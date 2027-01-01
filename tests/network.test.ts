import https from 'node:https';
import { expect, it } from 'vitest';
import { stripe } from '@/lib/stripe';

// Guards the other tests: none of them can reach a real account
it('tests cannot use the network', async () => {
  await expect(fetch('https://example.com')).rejects.toThrow();
  expect(() => https.get('https://example.com')).toThrow('Tests must not use the network.');
  await expect(stripe.balance.retrieve({}, { maxNetworkRetries: 0 })).rejects.toThrow();
});

it('tests use fake keys', () => {
  expect(process.env.STRIPE_SECRET_KEY).toBe('sk_test_fake');
  expect(process.env.UPSTASH_REDIS_REST_URL).toBe('');
});
