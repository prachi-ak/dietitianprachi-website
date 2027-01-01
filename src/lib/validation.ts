// Pragmatic check: one @, a dot in the domain, no spaces, quotes or brackets
const EMAIL = /^[^\s@<>"'(),:;\\[\]]+@[^\s@<>"'(),:;\\[\]]+\.[^\s@<>"'(),:;\\[\]]{2,}$/;

export function isValidEmail(value: string): boolean {
  return value.length <= 254 && EMAIL.test(value);
}

// Returns trimmed text, or null if it is not a string or is too long
export function cleanText(value: unknown, maxLength: number, multiline = false): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const control = multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g;
  const text    = value.replace(/\r\n/g, '\n').replace(control, ' ').trim();
  return text.length <= maxLength ? text : null;
}

// Names appear in emails we send, so links and markup are refused
const NOT_A_NAME = /[<>]|:\/\/|www\./i;

export interface ContactFields { name: string; email: string }
type Result<T> = { ok: true; data: T } | { ok: false; error: string };

function parseNameAndEmail(body: Record<string, unknown>): Result<ContactFields> {
  const name  = cleanText(body.name, 100);
  const email = cleanText(body.email, 254);
  if (!name || NOT_A_NAME.test(name)) return { ok: false, error: 'Please enter your name.' };
  if (!email || !isValidEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
  return { ok: true, data: { name, email } };
}

export function parseClientDetails(
  body: Record<string, unknown>
): Result<ContactFields & { phone: string; notes: string }> {
  const contact = parseNameAndEmail(body);
  if (!contact.ok) return contact;
  const phone = cleanText(body.phone, 30);
  const notes = cleanText(body.notes, 2000, true);
  if (phone === null || (phone && !/^[+\d\s().-]+$/.test(phone))) {
    return { ok: false, error: 'Please enter a valid phone number.' };
  }
  if (notes === null) return { ok: false, error: 'Please keep your notes under 2,000 characters.' };
  return { ok: true, data: { ...contact.data, phone, notes } };
}

export function parseContactMessage(
  body: Record<string, unknown>
): Result<ContactFields & { message: string }> {
  const contact = parseNameAndEmail(body);
  if (!contact.ok) return contact;
  const message = cleanText(body.message, 5000, true);
  if (!message) return { ok: false, error: 'Please enter a message of up to 5,000 characters.' };
  return { ok: true, data: { ...contact.data, message } };
}

// Reads a JSON object from a request; anything else becomes null
export async function readJsonObject(req: Request): Promise<Record<string, unknown> | null> {
  const body = await req.json().catch(() => null);
  return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
}
