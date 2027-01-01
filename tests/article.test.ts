import { describe, expect, it } from 'vitest';
import { articleText, formatPostDate, readTime, sanitizeArticle, slugify } from '@/lib/article';
import { defaultPosts } from '@/data/content';

describe('sanitizeArticle', () => {
  it('keeps the formatting the editor offers', () => {
    const html = '<h2>A</h2><h3>B</h3><p><strong>c</strong> <em>d</em></p><ul><li><p>e</p></li></ul><blockquote><p>f</p></blockquote>';
    expect(sanitizeArticle(html)).toBe(html);
  });

  it.each([
    '<script>alert(1)</script>', '<img src=x onerror=alert(1)>', '<iframe src="//x.test"></iframe>',
    '<style>*{}</style>', '<svg onload=alert(1)></svg>',
  ])('removes %s', (html) => { expect(sanitizeArticle(html)).toBe(''); });

  it('removes event handlers and unsafe links', () => {
    expect(sanitizeArticle('<p onclick="x()" style="color:red">Hi</p>')).toBe('<p>Hi</p>');
    expect(sanitizeArticle('<a href="javascript:alert(1)">x</a>')).not.toContain('javascript');
    expect(sanitizeArticle('<a href="https://nhs.uk">x</a>')).toContain('rel="noopener noreferrer"');
  });

  it('does not change the original article', () => {
    for (const { content } of defaultPosts) expect(articleText(sanitizeArticle(content))).toBe(articleText(content));
  });
});

it('articleText gives plain text', () => {
  expect(articleText('<h2>One</h2><p>Two &amp; <strong>three</strong></p>')).toBe('One Two & three');
});

it('readTime rounds up to at least a minute', () => {
  expect(readTime('<p>Hi</p>')).toBe('1 min read');
  expect(readTime(`<p>${'word '.repeat(401)}</p>`)).toBe('3 min read');
});

it('formatPostDate shows the day that was chosen', () => {
  expect(formatPostDate('2026-05-30')).toBe('30 May 2026');
});

it.each([
  ['Gut Health & You: Part 1', 'gut-health-you-part-1'],
  ['Crème brûlée’s secrets',   'creme-brulees-secrets'],
  ['New',                      'article'], // /admin/blog/new is the page for adding a post
  ['???',                      'article'],
])('slugify turns "%s" into "%s"', (title, slug) => { expect(slugify(title)).toBe(slug); });
