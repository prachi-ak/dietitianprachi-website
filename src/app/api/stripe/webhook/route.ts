import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { getBookingByStripeSession, releaseSlot, updateBooking } from '@/lib/bookings';
import { confirmBooking } from '@/lib/confirmBooking';
import Stripe from 'stripe';

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Missing signature or webhook secret.' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  if (event.type === 'checkout.session.completed' && session.payment_status === 'paid') {
    const booking = await getBookingByStripeSession(session.id);
    if (!booking) {
      console.error(`Payment received for unknown checkout session ${session.id}`);
    } else if (!(await confirmBooking(booking.id, 'paid'))) {
      // Already being handled; Stripe will retry and find it done
      return NextResponse.json({ error: 'Confirmation in progress.' }, { status: 409 });
    }
  }

  if (event.type === 'checkout.session.expired') {
    const booking = await getBookingByStripeSession(session.id);
    if (booking?.status === 'awaiting_payment') {
      await updateBooking(booking.id, { status: 'cancelled' });
      await releaseSlot(booking);
    }
  }

  return NextResponse.json({ received: true });
}
