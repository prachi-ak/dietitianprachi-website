import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultContent } from '@/data/content';
import { createSession } from '@/lib/adminSession';
import { getLatestContent, getLatestPost, getLatestPosts } from '@/lib/content';
import { publishChanges } from '@/lib/publish';
import { adminLogin, adminLogout } from '@/app/admin/actions';
import { deletePost, savePost, type PostInput } from '@/app/admin/blog/actions';
import { restoreSection, saveSection } from '@/app/admin/content/actions';

const jar = vi.hoisted(() => new Map<string, string>());
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-real-ip': '1.1.1.1' }),
  cookies: async () => ({
    get:    (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set:    (name: string, value: string) => { jar.set(name, value); },
    delete: (name: string) => { jar.delete(name); },
  }),
}));
vi.mock('next/navigation', () => ({ redirect: (to: string) => { throw new Error(`redirect ${to}`); } }));
vi.mock('@/lib/publish', () => ({ publishChanges: vi.fn() }));

const article: PostInput = {
  slug: null, title: 'Fibre', excerpt: '', content: '<p>About fibre.</p>', date: '2027-01-01', status: 'published',
};

beforeEach(() => {
  jar.clear();
  jar.set('admin_session', createSession());
  vi.mocked(publishChanges).mockClear();
});

describe('signing in', () => {
  const attempt = (password: string) => {
    const form = new FormData();
    form.set('password', password);
    return adminLogin(form);
  };

  it('needs the right password', async () => {
    jar.clear();
    await expect(attempt('wrong')).rejects.toThrow('redirect /admin?error=password');
    expect(jar.size).toBe(0);
    await expect(attempt('test-password')).rejects.toThrow(/redirect \/admin$/);
    expect(jar.has('admin_session')).toBe(true);
    await expect(adminLogout()).rejects.toThrow('redirect /admin');
    expect(jar.size).toBe(0);
  });

  it('locks after ten attempts, even for the right password', async () => {
    jar.clear();
    for (let i = 0; i < 10; i++) await expect(attempt('wrong')).rejects.toThrow('error=password');
    await expect(attempt('test-password')).rejects.toThrow('error=attempts');
    expect(jar.size).toBe(0);
  });
});

it('nothing can be changed without signing in', async () => {
  jar.set('admin_session', '9999999999999.forged');
  const before = await getLatestPosts();
  const results = [
    await saveSection('hero', { ...defaultContent.hero, tagline: 'Hacked' }),
    await restoreSection('hero'),
    await savePost(article),
    await deletePost(before[0].slug),
  ];
  expect(results.every((r) => !r.ok)).toBe(true);
  expect(await getLatestPosts()).toEqual(before);
  expect(await getLatestContent()).toEqual(defaultContent);
  expect(publishChanges).not.toHaveBeenCalled();
});

describe('website text', () => {
  it('saves and restores a section, updating the website each time', async () => {
    expect((await saveSection('hero', { ...defaultContent.hero, tagline: 'New' })).ok).toBe(true);
    expect((await getLatestContent()).hero.tagline).toBe('New');
    await restoreSection('hero');
    expect((await getLatestContent()).hero).toEqual(defaultContent.hero);
    expect(publishChanges).toHaveBeenCalledTimes(2);
  });

  it('refuses invalid text and unknown sections', async () => {
    expect(await saveSection('hero', { ...defaultContent.hero, tagline: '' })).toMatchObject({ ok: false, error: expect.stringContaining('Tagline') });
    expect((await saveSection('__proto__', {})).ok).toBe(false);
    expect(publishChanges).not.toHaveBeenCalled();
  });
});

describe('articles', () => {
  it('cleans the article and writes a summary when there is none', async () => {
    const result = await savePost({ ...article, content: '<p>About fibre.</p><script>alert(1)</script>' });
    expect(result).toMatchObject({ ok: true, post: { slug: 'fibre', content: '<p>About fibre.</p>', excerpt: 'About fibre.' } });
  });

  it('gives a second article with the same title its own address', async () => {
    await savePost(article);
    expect(await savePost(article)).toMatchObject({ ok: true, post: { slug: 'fibre-2' } });
  });

  it('keeps the address when the title changes', async () => {
    await savePost(article);
    await savePost({ ...article, slug: 'fibre', title: 'Renamed' });
    expect((await getLatestPost('fibre'))?.title).toBe('Renamed');
  });

  it.each([
    ['no title',        { title: ' ' }],
    ['a future date',   { date: '2027-01-02' }],
    ['a date that does not exist', { date: '2026-02-30' }],
    ['no text',         { content: '<p></p>' }],
  ])('will not publish with %s', async (_, change) => {
    expect((await savePost({ ...article, ...change })).ok).toBe(false);
  });

  it('can save an unfinished draft', async () => {
    expect((await savePost({ ...article, content: '', status: 'draft' })).ok).toBe(true);
  });

  it('will not bring back a deleted article', async () => {
    await savePost(article);
    await deletePost('fibre');
    expect((await savePost({ ...article, slug: 'fibre' })).ok).toBe(false);
  });
});
