import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCalendarEvent, getCalendarBusy } from '@/lib/googleCalendar';
import { addBooking } from './helpers/bookings';

const api = vi.hoisted(() => ({ query: vi.fn(), list: vi.fn(), insert: vi.fn(), get: vi.fn() }));
vi.mock('googleapis', () => ({
  google: {
    auth:     { OAuth2: class { setCredentials() {} } },
    calendar: () => ({ freebusy: { query: api.query }, events: { list: api.list, insert: api.insert, get: api.get } }),
  },
}));

const withMeet = { data: { conferenceData: { entryPoints: [{ entryPointType: 'video', uri: 'https://meet.test/abc' }] } } };

describe('getCalendarBusy', () => {
  beforeEach(() => { api.query.mockResolvedValue({ data: { calendars: { primary: { busy: [] } } } }); });

  it('blocks all-day events for their own UK day only', async () => {
    api.list.mockResolvedValue({ data: { items: [{ start: { date: '2027-07-05' }, end: { date: '2027-07-06' } }] } });
    expect(await getCalendarBusy('2027-07-05')).toEqual([
      { start: new Date('2027-07-04T23:00:00Z'), end: new Date('2027-07-05T23:00:00Z') },
    ]);
  });

  it('ignores events marked as free, but not out-of-office ones', async () => {
    const times = { start: { dateTime: '2027-01-04T09:00:00Z' }, end: { dateTime: '2027-01-04T10:00:00Z' } };
    api.list.mockResolvedValue({ data: { items: [
      { ...times, transparency: 'transparent' },
      { ...times, transparency: 'transparent', eventType: 'outOfOffice' },
    ] } });
    expect(await getCalendarBusy('2027-01-04')).toHaveLength(1);
  });
});

describe('createCalendarEvent', () => {
  it('books UK time in summer and returns the video link', async () => {
    api.insert.mockResolvedValue(withMeet);
    const booking = await addBooking({ date: '2027-07-05', time: '09:00' });
    expect(await createCalendarEvent(booking)).toBe('https://meet.test/abc');
    const event = api.insert.mock.calls.at(-1)![0].requestBody;
    expect(event.start.dateTime).toBe('2027-07-05T08:00:00.000Z');
    expect(event.end.dateTime).toBe('2027-07-05T09:00:00.000Z');
  });

  it('reuses the event if it was already added', async () => {
    api.insert.mockRejectedValue({ code: 409 });
    api.get.mockResolvedValue(withMeet);
    expect(await createCalendarEvent(await addBooking())).toBe('https://meet.test/abc');
  });
});
