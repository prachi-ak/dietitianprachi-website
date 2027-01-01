import sanitizeHtml from 'sanitize-html';

// Keeps only the formatting the blog editor offers. Everything else, including
// scripts, styles and anything pasted from Word, is removed.
export function sanitizeArticle(html: string): string {
  return sanitizeHtml(html, {
    allowedTags:       ['p', 'h2', 'h3', 'strong', 'em', 'u', 'ul', 'ol', 'li', 'blockquote', 'a', 'br'],
    allowedAttributes: { a: ['href', 'target', 'rel'] },
    allowedSchemes:    ['https', 'http', 'mailto'],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, { href = '' }) => {
        const attribs: Record<string, string> = { href };
        if (/^https?:/i.test(href)) Object.assign(attribs, { target: '_blank', rel: 'noopener noreferrer' });
        return { tagName, attribs };
      },
    },
  }).replace(/(<p>(\s|<br \/>|&nbsp;)*<\/p>\s*)+$/, '').trim();
}

export function articleText(html: string): string {
  const spaced = html.replace(/<\/(p|h2|h3|li|blockquote)>|<br \/>/g, ' $&');
  const text   = sanitizeHtml(spaced, { allowedTags: [], allowedAttributes: {} });
  const entities: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' };
  return text
    .replace(/&(amp|lt|gt|quot);/g, (entity) => entities[entity])
    .replace(/\s+/g, ' ')
    .trim();
}

export function readTime(html: string): string {
  const words = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

// '2026-05-30' -> '30 May 2026'
export function formatPostDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

export function slugify(title: string): string {
  const slug = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');
  // "new" is the address of the admin page for adding a post
  return !slug || slug === 'new' ? 'article' : slug;
}
