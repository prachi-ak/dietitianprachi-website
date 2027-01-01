import Link from 'next/link';
import { requireSignIn } from '@/lib/adminAuth';
import { formatPostDate } from '@/lib/article';
import { getLatestPosts } from '@/lib/content';
import AdminShell from '../AdminShell';

export const metadata = { title: 'Blog | Admin', robots: { index: false, follow: false } };

export default async function AdminBlogPage() {
  await requireSignIn();
  const posts = await getLatestPosts();

  return (
    <AdminShell
      active="blog"
      title="Blog"
      intro="The three newest published articles also appear on the home page."
      action={<Link href="/admin/blog/new" className="btn-primary py-2.5">New article</Link>}
    >
      {posts.length === 0 && (
        <p className="bg-white border border-sage-100 rounded-lg p-12 text-center font-sans text-sage-600 text-sm">
          No articles yet.
        </p>
      )}
      <ul className="space-y-3">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/admin/blog/${post.slug}`}
              className="bg-white border border-sage-100 hover:border-sage-400 rounded-lg p-5 flex items-start justify-between gap-4 transition-colors"
            >
              <span>
                <span className="font-serif text-sage-800 text-lg block">{post.title}</span>
                <span className="font-sans text-sm text-sage-600">{formatPostDate(post.date)}</span>
              </span>
              <span
                className={`font-sans text-xs border px-3 py-1 rounded-full flex-shrink-0 ${
                  post.status === 'published'
                    ? 'bg-sage-50 text-sage-700 border-sage-200'
                    : 'bg-yellow-50 text-yellow-800 border-yellow-200'
                }`}
              >
                {post.status === 'published' ? 'Published' : 'Draft'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
