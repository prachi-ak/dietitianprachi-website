import { expect, it } from 'vitest';
import { sendAdminNotificationEmail, sendClientReceiptEmail, sendContactEmail, sendReminderEmail, sendSlotConflictEmail } from '@/lib/email';
import { addBooking } from './helpers/bookings';
import { sentEmails } from './helpers/emails';

it('never puts markup from a client into an email', async () => {
  const markup  = '<img/src=x>';
  const booking = await addBooking({ clientName: markup, clientPhone: markup, notes: markup, serviceName: markup });
  await sendClientReceiptEmail(booking, '');
  await sendAdminNotificationEmail(booking, '');
  await sendReminderEmail(booking);
  await sendSlotConflictEmail(booking);
  expect(sentEmails).toHaveLength(4);
  for (const { html } of sentEmails) {
    expect(html).not.toContain(markup);
    expect(html).toContain('&lt;img/src=x&gt;');
  }
});

it('sends enquiries to Prachi, with replies going to the visitor', async () => {
  await sendContactEmail('Jane', 'jane@example.test', 'Hello');
  expect(sentEmails[0]).toMatchObject({ to: 'admin@example.test', replyTo: { address: 'jane@example.test' } });
  expect(sentEmails[0].text).toContain('Hello');
});
