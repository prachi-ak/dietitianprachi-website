import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as contact } from '@/app/api/contact/route';
import { GET as reminders } from '@/app/api/reminders/route';
import { addBooking, post } from './helpers/bookings';
import { sentEmails } from './helpers/emails';
import { TUESDAY } from './helpers/time';

describe('daily reminders', () => {
  const run = (secret = 'test-cron-secret') =>
    reminders(new NextRequest('https://site.test/api/reminders', { headers: { authorization: `Bearer ${secret}` } }));

  it('emails only confirmed clients with an appointment tomorrow, once', async () => {
    vi.setSystemTime(new Date('2027-01-04T08:00:00Z'));
    const due = await addBooking({ date: TUESDAY, status: 'confirmed' });
    await addBooking({ date: TUESDAY, time: '11:00', status: 'awaiting_payment' });
    await addBooking({ date: '2027-01-06', status: 'confirmed' });
    expect(await (await run()).json()).toMatchObject({ sent: [due.id], count: 1 });
    expect(await (await run()).json()).toMatchObject({ count: 0 });
    expect(sentEmails.map((m) => m.to)).toEqual([due.clientEmail]);
  });

  it('can only be run by Vercel', async () => {
    expect((await run('wrong')).status).toBe(401);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubEnv('CRON_SECRET', '');
    expect((await run('')).status).toBe(500);
  });
});

describe('contact form', () => {
  const message = { name: 'Jane', email: 'jane@example.test', message: 'Hello' };

  it('emails Prachi', async () => {
    expect((await contact(post(message))).status).toBe(200);
    expect(sentEmails).toHaveLength(1);
  });

  it('quietly ignores bots, and refuses bad or repeated messages', async () => {
    await contact(post({ ...message, website: 'https://spam.test' }));
    expect((await contact(post({ ...message, email: 'nope' }))).status).toBe(400);
    expect(sentEmails).toHaveLength(0);
    for (let i = 0; i < 5; i++) await contact(post(message));
    expect((await contact(post(message))).status).toBe(429);
  });
});
