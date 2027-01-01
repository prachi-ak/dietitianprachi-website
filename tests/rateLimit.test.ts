import { expect, it, vi } from 'vitest';
import { clientIp, withinLimit } from '@/lib/rateLimit';

it('allows attempts up to the limit, then again after the window', async () => {
  expect(await withinLimit('k', 2, 60)).toBe(true);
  expect(await withinLimit('k', 2, 60)).toBe(true);
  expect(await withinLimit('k', 2, 60)).toBe(false);
  expect(await withinLimit('other', 2, 60)).toBe(true);
  vi.setSystemTime(Date.now() + 61_000);
  expect(await withinLimit('k', 2, 60)).toBe(true);
});

it('prefers the address set by Vercel', () => {
  expect(clientIp(new Headers({ 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '2.2.2.2' }))).toBe('1.1.1.1');
  expect(clientIp(new Headers({ 'x-forwarded-for': '2.2.2.2, 3.3.3.3' }))).toBe('2.2.2.2');
});
