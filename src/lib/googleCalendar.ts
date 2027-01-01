import { google } from 'googleapis';
import { addMinutes } from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';
import type { Booking } from './bookings';
import { LONDON_TZ, SERVICE_DURATION } from './schedule';

function getAuth() {
  const client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  );
  client.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  return client;
}

export function isGoogleCalendarConfigured(): boolean {
  return !!(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN
  );
}

// Periods on the given day when the calendar is busy
export async function getCalendarBusy(dateStr: string): Promise<{ start: Date; end: Date }[]> {
  const calendar   = google.calendar({ version: 'v3', auth: getAuth() });
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

  const dayStart = fromZonedTime(`${dateStr}T00:00:00`, LONDON_TZ);
  const dayEnd   = fromZonedTime(`${dateStr}T23:59:59`, LONDON_TZ);

  // Run freebusy and events list in parallel
  const [freebusyRes, eventsRes] = await Promise.all([
    calendar.freebusy.query({
      requestBody: {
        timeMin: dayStart.toISOString(),
        timeMax: dayEnd.toISOString(),
        items:   [{ id: calendarId }],
      },
    }),
    calendar.events.list({
      calendarId,
      timeMin:      dayStart.toISOString(),
      timeMax:      dayEnd.toISOString(),
      singleEvents: true,
    }),
  ]);

  // Busy periods from freebusy API
  const freeBusy = (freebusyRes.data.calendars?.[calendarId]?.busy ?? []).map(
    ({ start, end }) => ({ start: new Date(start as string), end: new Date(end as string) })
  );

  // Also treat Out of Office events and any opaque (busy) timed events as blocked,
  // since Out of Office events are often excluded from the freebusy response.
  const eventBusy = (eventsRes.data.items ?? [])
    .filter((e) => {
      const isOutOfOffice   = e.eventType === 'outOfOffice';
      const isOpaque        = e.transparency !== 'transparent'; // default is opaque/busy
      const hasTiming       = !!(e.start?.dateTime || e.start?.date);
      return hasTiming && (isOutOfOffice || isOpaque);
    })
    .map((e) => {
      // Handle timed events and all-day events
      const start = e.start?.dateTime
        ? new Date(e.start.dateTime)
        : fromZonedTime(`${e.start!.date}T00:00:00`, LONDON_TZ);
      const end = e.end?.dateTime
        ? new Date(e.end.dateTime)
        : fromZonedTime(`${e.end!.date}T00:00:00`, LONDON_TZ); // Google's end date is exclusive
      return { start, end };
    });

  return [...freeBusy, ...eventBusy];
}

// Returns the Google Meet URL generated for the event
export async function createCalendarEvent(booking: Booking): Promise<string> {
  const calendar = google.calendar({ version: 'v3', auth: getAuth() });

  const duration  = SERVICE_DURATION[booking.serviceId] ?? 60;
  const startTime = fromZonedTime(`${booking.date}T${booking.time}:00`, LONDON_TZ);
  const endTime   = addMinutes(startTime, duration);

  const description = [
    `Client: ${booking.clientName}`,
    `Email:  ${booking.clientEmail}`,
    `Phone:  ${booking.clientPhone || 'Not provided'}`,
    `Service: ${booking.serviceName}`,
    booking.servicePrice === 0
      ? 'Payment: Free'
      : `Payment: £${booking.servicePrice} (${booking.paymentStatus})`,
    booking.notes ? `\nNotes from client: ${booking.notes}` : '',
  ].filter(Boolean).join('\n');

  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';
  const eventId    = booking.id.replace(/-/g, '');

  const response = await calendar.events.insert({
    calendarId,
    conferenceDataVersion: 1,   // required for Meet link generation
    sendNotifications:     false,
    requestBody: {
      id:          eventId, // fixed per booking, so a retry cannot add it twice
      summary:     `${booking.serviceName} - ${booking.clientName}`,
      description,
      start: { dateTime: startTime.toISOString(), timeZone: LONDON_TZ },
      end:   { dateTime: endTime.toISOString(),   timeZone: LONDON_TZ },
      conferenceData: {
        createRequest: {
          requestId:             booking.id,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      },
    },
  }).catch((err) => {
    if (Number(err?.code ?? err?.status) !== 409) throw err;
    return calendar.events.get({ calendarId, eventId }); // already added
  });

  // Extract the Meet link from the created event
  const entryPoints = response.data.conferenceData?.entryPoints ?? [];
  const meetEntry   = entryPoints.find((e) => e.entryPointType === 'video');
  return meetEntry?.uri ?? '';
}
