import net from 'node:net';
import { beforeEach, vi } from 'vitest';
import { fakeRedis } from './fakeRedis';
import { sentEmails } from './emails';
import { NOW } from './time';

// Nothing in these tests may reach a real service. The database and the mail
// server are replaced here, every key is fake, and real requests are refused.
vi.mock('@/lib/redis', async () => {
  const { fakeRedis } = await import('./fakeRedis');
  return { kv: fakeRedis, isStorageConfigured: () => true };
});

vi.mock('nodemailer', async () => {
  const { sendMail } = await import('./emails');
  return { default: { createTransport: () => ({ sendMail }) } };
});

vi.mock('next/cache', () => ({
  unstable_cache: (read: unknown) => read,
  revalidateTag:  vi.fn(),
}));

Object.assign(process.env, {
  ADMIN_PASSWORD:           'test-password',
  ADMIN_EMAIL:              'admin@example.test',
  CRON_SECRET:              'test-cron-secret',
  NEXT_PUBLIC_SITE_URL:     'https://site.test',
  SMTP_USER:                'site@example.test',
  STRIPE_SECRET_KEY:        'sk_test_fake',
  STRIPE_WEBHOOK_SECRET:    'whsec_fake',
  GOOGLE_CLIENT_ID:         '',
  GOOGLE_CLIENT_SECRET:     '',
  GOOGLE_REFRESH_TOKEN:     '',
  GOOGLE_CALENDAR_ID:       '',
  UPSTASH_REDIS_REST_URL:   '',
  UPSTASH_REDIS_REST_TOKEN: '',
});

net.Socket.prototype.connect = () => { throw new Error('Tests must not use the network.'); };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  fakeRedis.clear();
  sentEmails.length = 0;
});
