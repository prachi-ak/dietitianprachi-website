import { NextRequest, NextResponse } from 'next/server';
import { getAllBookings, updateBooking } from '@/lib/bookings';
import { sendReminderEmail } from '@/lib/email';
import { ukDate } from '@/lib/schedule';

export const dynamic = 'force-dynamic';

// Run daily by Vercel Cron, which sends CRON_SECRET in the Authorization header
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error('Reminders are not being sent: CRON_SECRET is not set.');
    return NextResponse.json({ error: 'CRON_SECRET is not configured.' }, { status: 500 });
  }
  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorised.' }, { status: 401 });
  }

  const tomorrow = ukDate(1);
  const due = (await getAllBookings()).filter(
    (b) => b.status === 'confirmed' && !b.reminderSent && b.date === tomorrow
  );

  const sent: string[] = [];
  const errors: string[] = [];
  for (const booking of due) {
    try {
      await sendReminderEmail(booking);
      await updateBooking(booking.id, { reminderSent: true });
      sent.push(booking.id);
    } catch (err) {
      console.error(`Reminder failed for booking ${booking.id}:`, err);
      errors.push(booking.id);
    }
  }

  return NextResponse.json({ sent, errors, count: sent.length });
}
