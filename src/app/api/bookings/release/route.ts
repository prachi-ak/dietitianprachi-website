import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { getBookingById, releaseSlot, updateBooking } from '@/lib/bookings';
import { readJsonObject } from '@/lib/validation';

// Called when a client comes back from checkout without paying, so the slot
// is free again straight away instead of when the checkout link expires.
export async function POST(req: NextRequest) {
  const body = await readJsonObject(req);
  if (typeof body?.bookingId !== 'string') {
    return NextResponse.json({ error: 'bookingId is required.' }, { status: 400 });
  }

  try {
    const booking = await getBookingById(body.bookingId);
    if (booking?.status !== 'awaiting_payment') return NextResponse.json({ released: false });

    // Close the payment link first. This fails if the payment has gone through,
    // in which case the booking must be left alone.
    if (booking.stripeSessionId) await stripe.checkout.sessions.expire(booking.stripeSessionId);

    await updateBooking(booking.id, { status: 'cancelled' });
    await releaseSlot(booking);
    return NextResponse.json({ released: true });
  } catch (err) {
    console.error('Could not release booking:', err);
    return NextResponse.json({ released: false });
  }
}
