import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { CHECKOUT_SECONDS, getBookingById, holdSlot, updateBooking, linkStripeSession } from '@/lib/bookings';
import { readJsonObject } from '@/lib/validation';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function POST(req: NextRequest) {
  try {
    const bookingId = (await readJsonObject(req))?.bookingId;
    if (typeof bookingId !== 'string') {
      return NextResponse.json({ error: 'bookingId is required.' }, { status: 400 });
    }

    const booking = await getBookingById(bookingId);
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found.' }, { status: 404 });
    }
    // One checkout link per booking, so nobody can pay for the same one twice
    if (booking.status !== 'awaiting_payment' || booking.stripeSessionId) {
      return NextResponse.json({ error: 'This booking can no longer be paid for.' }, { status: 409 });
    }
    if (!(await holdSlot(booking))) {
      return NextResponse.json({ error: 'That time is no longer available. Please choose another.' }, { status: 409 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency:     'gbp',
            unit_amount:  booking.servicePrice * 100,
            product_data: {
              name:        booking.serviceName,
              description: `Consultation with Prachi Acharekar on ${booking.date} at ${booking.time}`,
            },
          },
          quantity: 1,
        },
      ],
      mode:           'payment',
      success_url:    `${siteUrl}/book/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:     `${siteUrl}/book?service=${booking.serviceId}`,
      expires_at:     Math.floor(Date.now() / 1000) + CHECKOUT_SECONDS,
      customer_email: booking.clientEmail,
      metadata:       { bookingId: booking.id },
    });

    await Promise.all([
      updateBooking(booking.id, { stripeSessionId: session.id }),
      linkStripeSession(session.id, booking.id),
    ]);

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('Stripe checkout error:', err);
    return NextResponse.json({ error: 'Failed to create payment session.' }, { status: 500 });
  }
}
