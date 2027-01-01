import type { MetadataRoute } from 'next';
import { blogs } from '@/data/content';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/book', '/blog', ...blogs.map((b) => `/blog/${b.slug}`), '/privacy', '/terms']
    .map((path) => ({ url: `${SITE_URL}${path}` }));
}
