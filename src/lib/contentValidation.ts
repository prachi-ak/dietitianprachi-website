import { LINE_LIMITS, type Field, type Fields } from './contentSchema';
import { cleanText, isValidEmail } from './validation';

// Thrown with a message that can be shown to the person editing
export class ContentError extends Error {}

function cleanField(field: Field, value: unknown, where: string): unknown {
  const fail = (problem: string): never => { throw new ContentError(`${where}: ${problem}`); };

  switch (field.type) {
    case 'text':
    case 'textarea': {
      const text = cleanText(value, field.max, field.type === 'textarea');
      if (text === null) return fail(`please use ${field.max} characters or fewer.`);
      return text || fail('this cannot be empty.');
    }
    case 'email': {
      const email = cleanText(value, 254);
      return email && isValidEmail(email) ? email : fail('please enter a valid email address.');
    }
    case 'url': {
      const url = cleanText(value, 300);
      // Only ordinary web links: this also rules out "javascript:" addresses
      return url && /^https:\/\/[^\s"<>]+\.[^\s"<>]+$/.test(url) ? url : fail('please enter a full link starting with https://');
    }
    case 'price': {
      const price = typeof value === 'string' && value.trim() ? Number(value) : value;
      return typeof price === 'number' && Number.isInteger(price) && price >= 1 && price <= 2000
        ? price
        : fail('please enter a whole number of pounds between 1 and 2000.');
    }
    case 'lines': {
      if (!Array.isArray(value)) return fail('this is not a list.');
      const list = value.map((line) => cleanText(line, LINE_LIMITS.chars) ?? fail(`please keep each line to ${LINE_LIMITS.chars} characters or fewer.`));
      const kept = list.filter(Boolean);
      if (kept.length > LINE_LIMITS.count) return fail(`please use ${LINE_LIMITS.count} lines or fewer.`);
      return kept.length || field.optional ? kept : fail('please enter at least one line.');
    }
    case 'items': {
      if (!Array.isArray(value) || value.length < field.min || value.length > field.max) {
        return fail(`there must be between ${field.min} and ${field.max}.`);
      }
      return value.map((item, i) => cleanFields(field.fields, item, `${field.itemName} ${i + 1}`));
    }
    case 'group':
      return cleanFields(field.fields, value, field.label);
  }
}

// Returns only the known fields, cleaned. Throws ContentError if any are invalid.
export function cleanFields(fields: Fields, value: unknown, where = ''): Record<string, unknown> {
  const input = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(
    Object.entries(fields).map(([key, field]) => [
      key,
      cleanField(field, input[key], where && field.type !== 'group' ? `${where}, ${field.label}` : field.label),
    ])
  );
}
