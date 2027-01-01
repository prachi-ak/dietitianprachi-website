import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getBookingById, holdSlot } from '@/lib/bookings';
import { confirmBooking } from '@/lib/confirmBooking';
import { createCalendarEvent, isGoogleCalendarConfigured } from '@/lib/googleCalendar';
import { addBooking } from './helpers/bookings';
import { sentEmails } from './helpers/emails';

vi.mock('@/lib/googleCalendar', () => ({ createCalendarEvent: vi.fn(), isGoogleCalendarConfigured: vi.fn() }));

beforeEach(() => {
  vi.mocked(isGoogleCalendarConfigured).mockReturnValue(true);
  vi.mocked(createCalendarEvent).mockReset().mockResolvedValue('https://meet.test/abc');
});

describe('confirmBooking', () => {
  it('confirms, adds the video link and emails both people', async () => {
    const { id } = await addBooking();
    expect(await confirmBooking(id, 'paid')).toBe(true);
    expect(await getBookingById(id)).toMatchObject({ status: 'confirmed', paymentStatus: 'paid', meetUrl: 'https://meet.test/abc' });
    expect(sentEmails.map((m) => m.to)).toEqual(['jane@example.test', 'admin@example.test']);
  });

  it('only acts once, however many times it is called', async () => {
    const { id } = await addBooking();
    const together = await Promise.all([confirmBooking(id, 'paid'), confirmBooking(id, 'paid')]);
    expect(together.sort()).toEqual([false, true]);
    expect(await confirmBooking(id, 'paid')).toBe(true);
    expect(sentEmails).toHaveLength(2);
    expect(createCalendarEvent).toHaveBeenCalledOnce();
  });

  it('alerts Prachi instead of double booking when the slot has gone', async () => {
    const booking = await addBooking();
    await holdSlot({ ...booking, id: 'someone-else' }, true);
    await confirmBooking(booking.id, 'paid');
    expect(await getBookingById(booking.id)).toMatchObject({ status: 'needs_attention', paymentStatus: 'paid' });
    expect(sentEmails.map((m) => m.to)).toEqual(['admin@example.test']);
    expect(createCalendarEvent).not.toHaveBeenCalled();
  });

  it('still confirms when the calendar fails, and says so to Prachi', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(createCalendarEvent).mockRejectedValue(new Error('down'));
    const { id } = await addBooking();
    await confirmBooking(id, 'paid');
    expect((await getBookingById(id))?.status).toBe('confirmed');
    expect(sentEmails).toHaveLength(2);
    expect(sentEmails[1].html).toContain('could not be added to your Google Calendar');
  });
});
