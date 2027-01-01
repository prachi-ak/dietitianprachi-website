import type { MetadataRoute } from 'next';
import { getPublishedPosts } from '@/lib/content';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts();
  return ['', '/book', '/blog', ...posts.map((b) => `/blog/${b.slug}`), '/privacy', '/terms']
    .map((path) => ({ url: `${SITE_URL}${path}` }));
}
