'use server';

import { isSignedIn } from '@/lib/adminAuth';
import { articleText, sanitizeArticle, slugify } from '@/lib/article';
import { addPost, removePost, replacePost } from '@/lib/content';
import { publishChanges } from '@/lib/publish';
import { ukDate } from '@/lib/schedule';
import { cleanText } from '@/lib/validation';
import type { Post } from '@/data/content';

export type PostInput  = Omit<Post, 'slug'> & { slug: string | null }; // null for a new post
export type PostResult = { ok: true; post: Post } | { ok: false; error: string };

const SIGNED_OUT  = 'You have been signed out. Sign in again in another tab, then come back here and save: your changes are still on this page.';
const FAILED      = 'The article could not be saved. Please try again in a moment.';
const MAX_ARTICLE = 200_000;

function isRealDate(date: unknown): date is string {
  return typeof date === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && !Number.isNaN(Date.parse(date))
    && new Date(date).toISOString().startsWith(date);
}

export async function savePost(input: PostInput): Promise<PostResult> {
  const fail = (error: string): PostResult => ({ ok: false, error });
  if (!(await isSignedIn())) return fail(SIGNED_OUT);

  const title = cleanText(input?.title, 150);
  if (!title) return fail('Please enter a title of up to 150 characters.');
  const summary = cleanText(input.excerpt, 400);
  if (summary === null) return fail('Please keep the summary to 400 characters or fewer.');
  if (!isRealDate(input.date)) return fail('Please choose a date.');
  if (input.date > ukDate()) return fail('The date cannot be in the future. Save the article as a draft until you are ready to publish it.');
  if (typeof input.content !== 'string' || input.content.length > MAX_ARTICLE) return fail('This article is too long.');

  const status  = input.status === 'published' ? 'published' : 'draft';
  const content = sanitizeArticle(input.content);
  const text    = articleText(content);
  if (status === 'published' && !text) return fail('Please write the article before publishing it.');

  // Without a summary, use the start of the article, cut at a word
  const excerpt = summary || (text.length > 200 ? `${text.slice(0, 200).replace(/\s+\S*$/, '')}...` : text);
  const details = { title, excerpt, content, date: input.date, status } as const;

  try {
    if (input.slug !== null) {
      const post: Post = { slug: String(input.slug), ...details };
      if (!(await replacePost(post))) return fail('This article has been deleted, so it cannot be updated.');
      publishChanges();
      return { ok: true, post };
    }

    // New post: if the address is taken, try title-2, title-3 and so on
    const base = slugify(title);
    for (let n = 1; n <= 20; n++) {
      const post: Post = { slug: n === 1 ? base : `${base}-${n}`, ...details };
      if (await addPost(post)) {
        publishChanges();
        return { ok: true, post };
      }
    }
    return fail('Several articles already have this title. Please choose a different one.');
  } catch (err) {
    console.error('Could not save article:', err);
    return fail(FAILED);
  }
}

export async function deletePost(slug: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await isSignedIn())) return { ok: false, error: SIGNED_OUT };
  try {
    await removePost(String(slug));
    publishChanges();
    return { ok: true };
  } catch (err) {
    console.error('Could not delete article:', err);
    return { ok: false, error: 'The article could not be deleted. Please try again in a moment.' };
  }
}
