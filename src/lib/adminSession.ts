import { createHash, createHmac, timingSafeEqual } from 'crypto';

export const SESSION_COOKIE  = 'admin_session';
export const SESSION_SECONDS = 60 * 60 * 8; // 8 hours

// No fallback: without a real password the dashboard stays locked
function adminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  return password && password !== 'changeme123' ? password : null;
}

export function isAdminConfigured(): boolean {
  return adminPassword() !== null;
}

function safeEqual(a: string, b: string): boolean {
  const digest = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function isCorrectPassword(attempt: string): boolean {
  const password = adminPassword();
  return password !== null && safeEqual(attempt, password);
}

// Signed with the password, so changing it signs everyone out
function sign(expires: string, password: string): string {
  return createHmac('sha256', password).update(`admin-session:${expires}`).digest('hex');
}

export function createSession(now = Date.now()): string {
  const password = adminPassword();
  if (!password) throw new Error('ADMIN_PASSWORD is not configured.');
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires, password)}`;
}

export function isValidSession(cookie: string | undefined, now = Date.now()): boolean {
  const password = adminPassword();
  if (!password || !cookie) return false;
  const [expires, signature] = cookie.split('.');
  return !!expires && !!signature && Number(expires) > now && safeEqual(signature, sign(expires, password));
}
