import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getOpenSlots } from '@/lib/availability';
import { getCalendarBusy, isGoogleCalendarConfigured } from '@/lib/googleCalendar';
import { addBooking } from './helpers/bookings';
import { MONDAY, TUESDAY } from './helpers/time';

vi.mock('@/lib/googleCalendar', () => ({ getCalendarBusy: vi.fn(), isGoogleCalendarConfigured: vi.fn() }));

beforeEach(() => { vi.mocked(isGoogleCalendarConfigured).mockReturnValue(false); });

describe('getOpenSlots', () => {
  it('offers nothing outside the days that can be booked', async () => {
    for (const date of ['2027-01-01', '2027-01-02', '2027-03-01', '2020-01-06', 'x']) {
      expect(await getOpenSlots(date, 'discovery-call')).toEqual([]);
    }
    expect(await getOpenSlots(MONDAY, 'unknown')).toEqual([]);
  });

  it('removes only the times that overlap a booking', async () => {
    await addBooking({ time: '10:00', status: 'confirmed' }); // an hour
    expect(await getOpenSlots(MONDAY, 'general-initial'))
      .toEqual(['09:00', '11:00', '11:30', '12:00', '12:30', '13:00']);
    expect(await getOpenSlots(TUESDAY, 'general-initial')).toContain('10:00');
  });

  it('removes times when the Google calendar is busy', async () => {
    vi.mocked(isGoogleCalendarConfigured).mockReturnValue(true);
    vi.mocked(getCalendarBusy).mockResolvedValue([
      { start: new Date('2027-01-04T09:15:00Z'), end: new Date('2027-01-04T10:00:00Z') },
    ]);
    const slots = await getOpenSlots(MONDAY, 'discovery-call');
    expect(slots).not.toContain('09:30');
    expect(slots).toEqual(expect.arrayContaining(['09:00', '10:00'])); // these only touch it
  });

  it('still respects bookings when Google cannot be reached', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(isGoogleCalendarConfigured).mockReturnValue(true);
    vi.mocked(getCalendarBusy).mockRejectedValue(new Error('down'));
    await addBooking({ time: '09:00', status: 'confirmed' });
    const slots = await getOpenSlots(MONDAY, 'discovery-call');
    expect(slots).not.toContain('09:00');
    expect(slots).toContain('10:00');
  });
});
