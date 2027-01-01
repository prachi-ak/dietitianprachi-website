import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { defaultContent, defaultPosts, type Post, type SectionKey, type SiteContent } from '@/data/content';
import { isStorageConfigured, kv } from './redis';
import { SERVICE_DURATION } from './schedule';

// How this stays fast: public pages are static files. They read content through
// the cached functions below while being built, so visitors never wait for Redis.
// Saving in the admin area clears the cache by tag, and the pages are rebuilt.

export const CONTENT_TAG = 'site-content';
export const SECTION_KEYS = Object.keys(defaultContent) as SectionKey[];

// Also refresh hourly in the background, in case a rebuild was ever missed
const CACHE_OPTIONS = { tags: [CONTENT_TAG], revalidate: 3600 };

const sectionStorageKey = (key: SectionKey) => `content:section:${key}`;
const POSTS_KEY  = 'content:posts';         // hash of slug -> post
const SEEDED_KEY = 'content:posts:seeded';  // set once posts live in Redis

type Stored = Partial<Record<SectionKey, Record<string, unknown>>>;

// If storage fails, the error is passed on: Next.js then keeps serving the last
// good version of the page. Falling back to the defaults would publish old text.
// Only local development, where storage is optional, carries on without it.
async function orDefaultInDevelopment<T>(read: () => Promise<T>, fallback: T): Promise<T> {
  if (!isStorageConfigured()) return fallback;
  try {
    return await read();
  } catch (err) {
    if (process.env.NODE_ENV === 'production') throw err;
    console.warn('Showing the original site text, because Redis could not be reached.');
    return fallback;
  }
}

async function readSections(): Promise<Stored> {
  return orDefaultInDevelopment(async () => {
    const values = await kv.mget<(Record<string, unknown> | null)[]>(...SECTION_KEYS.map(sectionStorageKey));
    return Object.fromEntries(SECTION_KEYS.map((key, i) => [key, values[i] ?? {}]));
  }, {});
}

// Fields missing from storage, such as ones added later, use the original text
function merge(stored: Stored): SiteContent {
  const content = Object.fromEntries(
    SECTION_KEYS.map((key) => [key, { ...defaultContent[key], ...stored[key] }])
  );
  return content as unknown as SiteContent;
}

async function readPosts(): Promise<Post[]> {
  return orDefaultInDevelopment(async () => {
    const stored = await kv.hgetall<Record<string, Post>>(POSTS_KEY);
    if (stored) return Object.values(stored);
    return (await kv.get(SEEDED_KEY)) ? [] : defaultPosts; // [] when every post was deleted
  }, defaultPosts);
}

const newestFirst = (posts: Post[]) =>
  [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

// ---- Cached: for public pages -------------------------------------------

const cachedSections = unstable_cache(readSections, ['site-sections'], CACHE_OPTIONS);
const cachedPosts    = unstable_cache(readPosts,    ['site-posts'],    CACHE_OPTIONS);

export const getContent = cache(async (): Promise<SiteContent> => merge(await cachedSections()));

export const getPublishedPosts = cache(async (): Promise<Post[]> =>
  newestFirst(await cachedPosts()).filter((p) => p.status === 'published')
);

// ---- Uncached: for the admin area and for taking bookings ------------------

export async function getLatestContent(): Promise<SiteContent> {
  return merge(await readSections());
}

export async function getLatestPosts(): Promise<Post[]> {
  return newestFirst(await readPosts());
}

export async function getLatestPost(slug: string): Promise<Post | undefined> {
  return (await readPosts()).find((p) => p.slug === slug);
}

// ---- Writing (the caller must check that the admin is signed in) -----------

export async function storeSection(key: SectionKey, value: Record<string, unknown>): Promise<void> {
  await kv.set(sectionStorageKey(key), value);
}

export async function resetSection(key: SectionKey): Promise<void> {
  await kv.del(sectionStorageKey(key));
}

// Copies the original posts into Redis before the first change to any post
async function ensureSeeded(): Promise<void> {
  if (await kv.get(SEEDED_KEY)) return;
  for (const post of defaultPosts) await kv.hsetnx(POSTS_KEY, post.slug, post);
  await kv.set(SEEDED_KEY, 1);
}

// Adds a post, or returns false if its web address is already used
export async function addPost(post: Post): Promise<boolean> {
  await ensureSeeded();
  return (await kv.hsetnx(POSTS_KEY, post.slug, post)) === 1;
}

// Updates an existing post, or returns false if it has been deleted
export async function replacePost(post: Post): Promise<boolean> {
  await ensureSeeded();
  if (!(await kv.hexists(POSTS_KEY, post.slug))) return false;
  await kv.hset(POSTS_KEY, { [post.slug]: post });
  return true;
}

export async function removePost(slug: string): Promise<void> {
  await ensureSeeded();
  await kv.hdel(POSTS_KEY, slug);
}

// ---- Services --------------------------------------------------------------

const SERVICE_GROUPS = {
  'discovery-call':    'discovery',
  'general-initial':   'general',
  'general-followup':  'general',
  'oncology-initial':  'oncology',
  'oncology-followup': 'oncology',
} as const;

type ServiceId = keyof typeof SERVICE_GROUPS;

export interface Service {
  id:          ServiceId;
  group:       (typeof SERVICE_GROUPS)[ServiceId];
  name:        string;
  duration:    string;
  price:       number; // whole pounds; 0 is free
  description: string;
  features:    string[];
  conditions?: string[];
}

export function listServices(content: SiteContent): Service[] {
  return (Object.keys(SERVICE_GROUPS) as ServiceId[]).map((id) => ({
    price:    0,
    ...content.services[id],
    id,
    group:    SERVICE_GROUPS[id],
    duration: `${SERVICE_DURATION[id]} minutes`,
  }));
}
