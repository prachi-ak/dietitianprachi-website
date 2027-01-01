import Link from 'next/link';
import { CheckCircle2, Info } from 'lucide-react';
import { getBookingById, getBookingByStripeSession } from '@/lib/bookings';
import { stripe } from '@/lib/stripe';
import { getContent } from '@/lib/content';
import { defaultContent } from '@/data/content';

export const metadata = {
  title:  'Your Booking | Dietitian Prachi',
  robots: { index: false, follow: false },
};

type Outcome = 'free' | 'paid' | 'conflict' | 'unknown';

const CONTENT: Record<Outcome, { title: string; message: string }> = {
  free: {
    title:   'Appointment Confirmed',
    message: 'Your discovery call is confirmed. A confirmation email with your appointment details has been sent to you.',
  },
  paid: {
    title:   'Payment Received',
    message: 'Thank you, your payment has been received. A confirmation email with your appointment details is on its way.',
  },
  conflict: {
    title:   'We Need to Find You a New Time',
    message: 'Your payment has been received, but your chosen time was taken before it came through. Prachi will contact you to arrange a new time or a refund.',
  },
  unknown: {
    title:   'We Could Not Find That Booking',
    message: 'If you have just booked, please check your email for a confirmation. If nothing arrives, contact {email} before booking again.',
  },
};

async function getOutcome(bookingId?: string, sessionId?: string): Promise<Outcome> {
  try {
    if (bookingId) {
      const booking = await getBookingById(bookingId);
      return booking?.status === 'confirmed' && booking.servicePrice === 0 ? 'free' : 'unknown';
    }
    if (!sessionId) return 'unknown';

    const booking = await getBookingByStripeSession(sessionId);
    if (!booking) return 'unknown';
    if (booking.status === 'needs_attention') return 'conflict';
    if (booking.status === 'confirmed') return 'paid';
    // The client can get here before Stripe has notified us, so ask Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return session.payment_status === 'paid' ? 'paid' : 'unknown';
  } catch (err) {
    console.error('Could not look up booking:', err);
    return 'unknown';
  }
}

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ booking?: string; session_id?: string }>;
}) {
  const { booking, session_id } = await searchParams;
  const outcome = await getOutcome(booking, session_id);
  const { title, message } = CONTENT[outcome];
  const { contact } = await getContent().catch(() => defaultContent);
  const Icon = outcome === 'free' || outcome === 'paid' ? CheckCircle2 : Info;

  return (
    <main className="min-h-screen bg-sage-50 flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-full bg-sage-100 border border-sage-200 flex items-center justify-center mx-auto mb-6">
          <Icon size={32} className="text-sage-500" />
        </div>

        <h1 className="font-serif text-3xl text-sage-900 mb-4">{title}</h1>

        <p className="font-sans text-sage-600 leading-relaxed mb-4">{message.replace('{email}', contact.email)}</p>

        {(outcome === 'free' || outcome === 'paid') && (
          <p className="font-sans text-sage-600 text-sm leading-relaxed mb-8">
            Please check your inbox, including your spam folder, if it does not arrive within a few minutes.
          </p>
        )}

        <Link href="/" className="btn-primary">
          Return to Home
        </Link>
      </div>
    </main>
  );
}
