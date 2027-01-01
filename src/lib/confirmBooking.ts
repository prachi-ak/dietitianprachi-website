import { kv } from './redis';
import { getBookingById, holdSlot, updateBooking, type Booking } from './bookings';
import { createCalendarEvent, isGoogleCalendarConfigured } from './googleCalendar';
import { sendAdminNotificationEmail, sendClientReceiptEmail, sendSlotConflictEmail } from './email';

async function sendAll(bookingId: string, emails: Promise<void>[]) {
  for (const result of await Promise.allSettled(emails)) {
    if (result.status === 'rejected') {
      console.error(`Email failed for booking ${bookingId}:`, result.reason);
    }
  }
}

// Confirms a booking once: claims the slot for good, adds the calendar event and
// sends the emails. Returns false if another request is confirming it right now.
export async function confirmBooking(
  id: string,
  paymentStatus: Booking['paymentStatus']
): Promise<boolean> {
  const lock = `lock:confirm:${id}`;
  if (!(await kv.set(lock, 1, { nx: true, ex: 60 }))) return false;

  try {
    const booking = await getBookingById(id);
    if (!booking) return true;
    if (booking.status === 'confirmed' || booking.status === 'needs_attention') return true;

    if (!(await holdSlot(booking, true))) {
      const conflicted = { ...booking, status: 'needs_attention' as const, paymentStatus };
      await updateBooking(id, conflicted);
      await sendAll(id, [sendSlotConflictEmail(conflicted)]);
      return true;
    }

    const confirmed: Booking = { ...booking, status: 'confirmed', paymentStatus };
    await updateBooking(id, confirmed);

    let meetUrl = '';
    if (isGoogleCalendarConfigured()) {
      try {
        meetUrl = await createCalendarEvent(confirmed);
      } catch (err) {
        console.error(`Calendar/Meet creation failed for booking ${id}:`, err);
      }
    }
    if (meetUrl) await updateBooking(id, { meetUrl });

    await sendAll(id, [
      sendClientReceiptEmail(confirmed, meetUrl),
      sendAdminNotificationEmail(confirmed, meetUrl),
    ]);
    return true;
  } finally {
    await kv.del(lock);
  }
}
