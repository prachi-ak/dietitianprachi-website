import { notFound } from 'next/navigation';
import { requireSignIn } from '@/lib/adminAuth';
import { getLatestPost } from '@/lib/content';
import { ukDate } from '@/lib/schedule';
import AdminShell from '../../AdminShell';
import PostEditor from '../PostEditor';

export const metadata = { title: 'Edit article | Admin', robots: { index: false, follow: false } };

interface Props {
  params:       Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}

export default async function EditPostPage({ params, searchParams }: Props) {
  await requireSignIn();
  const post = await getLatestPost((await params).slug);
  if (!post) notFound();

  return (
    <AdminShell active="blog" title="Edit article" back={{ href: '/admin/blog', label: 'All articles' }}>
      <PostEditor key={post.slug} today={ukDate()} initial={post} justSaved={(await searchParams).saved === '1'} />
    </AdminShell>
  );
}
