import { describe, expect, it } from 'vitest';
import { cleanText, isValidEmail, parseClientDetails, parseContactMessage, readJsonObject } from '@/lib/validation';
import { post } from './helpers/bookings';

const client = { name: 'Jane Doe', email: 'jane@example.test', phone: '+44 (0)20 7946 0000', notes: 'Hello' };

describe('isValidEmail', () => {
  it.each(['jane@example.test', 'j.o+tag@mail.example.co.uk', "o'neil@example.test".replace("'", '')])('accepts %s', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each(['', 'nope', 'a@b', 'a b@example.test', 'a@example.test,b@example.test', '<a@example.test>', `${'a'.repeat(250)}@b.co`])(
    'refuses "%s"', (email) => { expect(isValidEmail(email)).toBe(false); }
  );
});

describe('cleanText', () => {
  it('trims, and removes line breaks unless they are allowed', () => {
    expect(cleanText('  one\r\ntwo ', 50)).toBe('one two');
    expect(cleanText('one\r\ntwo', 50, true)).toBe('one\ntwo');
  });

  it('returns null for text that is too long or not text', () => {
    expect(cleanText('abcd', 3)).toBeNull();
    expect(cleanText({ a: 1 }, 50)).toBeNull();
    expect(cleanText(undefined, 50)).toBe('');
  });
});

describe('parseClientDetails', () => {
  it('accepts normal details', () => {
    expect(parseClientDetails(client)).toEqual({ ok: true, data: client });
  });

  it.each([
    ['a missing name',     { name: undefined }],
    ['markup in the name', { name: '<a>Jane</a>' }],
    ['a link in the name', { name: 'see http://x.test' }],
    ['a bad email',        { email: 'nope' }],
    ['a bad phone number', { phone: '<b>' }],
    ['very long notes',    { notes: 'x'.repeat(2001) }],
  ])('refuses %s', (_, change) => {
    expect(parseClientDetails({ ...client, ...change }).ok).toBe(false);
  });
});

describe('parseContactMessage', () => {
  it('needs a message', () => {
    expect(parseContactMessage({ ...client, message: 'Hi' }).ok).toBe(true);
    expect(parseContactMessage({ ...client, message: '  ' }).ok).toBe(false);
  });
});

describe('readJsonObject', () => {
  it.each(['not json', 'null', '[]', '"text"'])('refuses %s', async (body) => {
    expect(await readJsonObject(post(body))).toBeNull();
  });
});
