import type { SendMailOptions } from 'nodemailer';

export const sentEmails: SendMailOptions[] = [];

export async function sendMail(message: SendMailOptions) {
  sentEmails.push(message);
}
