import { describe, expect, it, vi } from 'vitest';
import { defaultContent, defaultPosts, type Post } from '@/data/content';
import {
  SECTION_KEYS, addPost, getContent, getLatestPosts, getPublishedPosts, listServices, removePost, replacePost, resetSection, storeSection,
} from '@/lib/content';
import { contentSections, isSectionKey } from '@/lib/contentSchema';
import { cleanFields } from '@/lib/contentValidation';
import { SERVICE_DURATION } from '@/lib/schedule';
import { fakeRedis } from './helpers/fakeRedis';

const post = (changes: Partial<Post> = {}): Post =>
  ({ slug: 'a', title: 'A', excerpt: '', content: '<p>a</p>', date: '2026-12-01', status: 'published', ...changes });

describe('editable text', () => {
  it.each(SECTION_KEYS)('the original "%s" text passes the editor\'s own checks unchanged', (key) => {
    expect(cleanFields(contentSections[key].fields, defaultContent[key])).toEqual(defaultContent[key]);
  });

  it('only recognises real sections', () => {
    expect(isSectionKey('hero')).toBe(true);
    for (const key of ['toString', '__proto__', 'nope']) expect(isSectionKey(key)).toBe(false);
  });

  it.each([
    ['empty text',          'hero',    { tagline: ' ' }],
    ['text of wrong type',  'hero',    { tagline: { a: 1 } }],
    ['text too long',       'hero',    { tagline: 'x'.repeat(161) }],
    ['an empty list',       'hero',    { highlights: ['', ' '] }],
    ['an unsafe link',      'contact', { linkedinUrl: 'javascript:alert(1)' }],
    ['a bad email',         'contact', { email: 'nope' }],
    ['too few steps',       'howItWorks', { steps: [] }],
  ] as const)('refuses %s', (_, key, change) => {
    expect(() => cleanFields(contentSections[key].fields, { ...defaultContent[key], ...change })).toThrow();
  });

  it.each([0, -5, 1.5, 2001, 'abc', '', null])('refuses a price of %s', (price) => {
    const initial = { ...defaultContent.services['general-initial'], price };
    expect(() => cleanFields(contentSections.services.fields, { ...defaultContent.services, 'general-initial': initial })).toThrow();
  });

  it('drops fields it does not know', () => {
    expect(cleanFields(contentSections.hero.fields, { ...defaultContent.hero, extra: 1 })).not.toHaveProperty('extra');
  });

  it('shows saved text, and the original text for anything not saved', async () => {
    await storeSection('hero', { tagline: 'New' });
    const content = await getContent();
    expect(content.hero.tagline).toBe('New');
    expect(content.hero.intro).toBe(defaultContent.hero.intro);
    expect(content.faqs).toEqual(defaultContent.faqs);
    await resetSection('hero');
    expect((await getContent()).hero).toEqual(defaultContent.hero);
  });
});

it('listServices has every service, with the saved price', () => {
  const services = listServices({
    ...defaultContent,
    services: { ...defaultContent.services, 'general-initial': { ...defaultContent.services['general-initial'], price: 135 } },
  });
  expect(services.map((s) => s.id).sort()).toEqual(Object.keys(SERVICE_DURATION).sort());
  expect(services.find((s) => s.id === 'general-initial')).toMatchObject({ price: 135, duration: '60 minutes' });
  expect(services.find((s) => s.id === 'discovery-call')?.price).toBe(0);
});

describe('blog posts', () => {
  it('starts with the original posts and keeps them when one is added', async () => {
    expect(await getLatestPosts()).toEqual(defaultPosts);
    expect(await addPost(post())).toBe(true);
    expect((await getLatestPosts()).map((p) => p.slug)).toEqual(['a', ...defaultPosts.map((p) => p.slug)]);
  });

  it('will not overwrite a post that has the same address', async () => {
    await addPost(post());
    expect(await addPost(post({ title: 'B' }))).toBe(false);
  });

  it('hides drafts from visitors', async () => {
    await addPost(post({ status: 'draft' }));
    expect((await getPublishedPosts()).some((p) => p.slug === 'a')).toBe(false);
    await replacePost(post());
    expect((await getPublishedPosts())[0].slug).toBe('a');
  });

  it('does not bring deleted posts back', async () => {
    for (const { slug } of defaultPosts) await removePost(slug);
    expect(await getLatestPosts()).toEqual([]);
    expect(await replacePost(defaultPosts[0])).toBe(false);
  });
});

it('a database failure is reported, rather than showing old text', async () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.spyOn(fakeRedis, 'mget').mockRejectedValue(new Error('down'));
  await expect(getContent()).rejects.toThrow('down');
});
