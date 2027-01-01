import { describe, expect, it, vi } from 'vitest';
import { SESSION_SECONDS, createSession, isAdminConfigured, isCorrectPassword, isValidSession } from '@/lib/adminSession';

describe('admin session', () => {
  it('checks the password', () => {
    expect(isCorrectPassword('test-password')).toBe(true);
    expect(isCorrectPassword('wrong')).toBe(false);
  });

  it('accepts its own cookie until it expires', () => {
    const cookie = createSession();
    expect(cookie).not.toContain('test-password');
    expect(isValidSession(cookie)).toBe(true);
    expect(isValidSession(cookie, Date.now() + SESSION_SECONDS * 1000)).toBe(false);
  });

  it('refuses a cookie with a changed expiry or signature', () => {
    const [expires, signature] = createSession().split('.');
    expect(isValidSession(`${Number(expires) + 1}.${signature}`)).toBe(false);
    expect(isValidSession(`${expires}.${'0'.repeat(64)}`)).toBe(false);
    expect(isValidSession(undefined)).toBe(false);
    expect(isValidSession('')).toBe(false);
  });

  it('signs everyone out when the password changes', () => {
    const cookie = createSession();
    vi.stubEnv('ADMIN_PASSWORD', 'another-password');
    expect(isValidSession(cookie)).toBe(false);
  });

  it.each(['', 'changeme123'])('stays locked when the password is "%s"', (password) => {
    const cookie = createSession();
    vi.stubEnv('ADMIN_PASSWORD', password);
    expect(isAdminConfigured()).toBe(false);
    expect(isCorrectPassword(password)).toBe(false);
    expect(isValidSession(cookie)).toBe(false);
  });
});
