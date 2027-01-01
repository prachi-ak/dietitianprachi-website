import { kv } from './redis';

// Counts an attempt and reports whether it is within the limit
export async function withinLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const redisKey = `ratelimit:${key}`;
  // One transaction, so the counter is never left without an expiry
  const [, count] = await kv.multi()
    .set(redisKey, 0, { nx: true, ex: windowSeconds })
    .incr(redisKey)
    .exec<[unknown, number]>();
  return count <= limit;
}

// Vercel sets x-real-ip itself, so a visitor cannot fake it there
export function clientIp(headers: Headers): string {
  return headers.get('x-real-ip')
    ?? headers.get('x-forwarded-for')?.split(',')[0].trim()
    ?? 'unknown';
}
