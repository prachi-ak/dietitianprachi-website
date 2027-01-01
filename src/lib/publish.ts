import 'server-only';
import { revalidateTag } from 'next/cache';
import { after } from 'next/server';
import { CONTENT_TAG, getLatestPosts } from './content';
import { SITE_URL } from './site';

// Rebuilds the public pages after a change. They are then requested once from
// here, so the rebuild is finished before the next visitor arrives.
export function publishChanges(): void {
  revalidateTag(CONTENT_TAG);

  after(async () => {
    const posts = await getLatestPosts();
    const paths = [
      '/', '/book', '/blog', '/privacy', '/terms', '/sitemap.xml',
      ...posts.filter((p) => p.status === 'published').slice(0, 10).map((p) => `/blog/${p.slug}`),
    ];
    await Promise.allSettled(
      paths.map((path) => fetch(`${SITE_URL}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(10_000) }))
    );
  });
}
