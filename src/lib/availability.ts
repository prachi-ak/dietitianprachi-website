import { addMinutes } from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';
import { getAllBookings, occupiesSlot } from './bookings';
import { getCalendarBusy, isGoogleCalendarConfigured } from './googleCalendar';
import { LONDON_TZ, SERVICE_DURATION, bookableDates, slotsWithinHours, toMinutes } from './schedule';

// The single source of truth for which times can be booked. Used both to show
// slots and to check them again when a booking is made.
export async function getOpenSlots(date: string, serviceId: string): Promise<string[]> {
  const duration = SERVICE_DURATION[serviceId];
  if (!duration || !bookableDates().includes(date)) return [];

  const [bookings, calendarBusy] = await Promise.all([
    getAllBookings(),
    isGoogleCalendarConfigured()
      ? getCalendarBusy(date).catch((err) => {
          // Bookings made on this site are still respected below
          console.error('Google Calendar unavailable; personal events are not being checked:', err);
          return [];
        })
      : [],
  ]);

  const dayBookings = bookings.filter((b) => b.date === date && occupiesSlot(b));

  return slotsWithinHours(duration).filter((slot) => {
    const start = toMinutes(slot);
    const end   = start + duration;
    const clashesWithBooking = dayBookings.some((b) => {
      const bookedStart = toMinutes(b.time);
      return start < bookedStart + (SERVICE_DURATION[b.serviceId] ?? 60) && end > bookedStart;
    });
    if (clashesWithBooking) return false;

    const slotStart = fromZonedTime(`${date}T${slot}:00`, LONDON_TZ);
    const slotEnd   = addMinutes(slotStart, duration);
    return !calendarBusy.some((busy) => slotStart < busy.end && slotEnd > busy.start);
  });
}
