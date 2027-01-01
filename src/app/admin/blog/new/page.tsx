import { requireSignIn } from '@/lib/adminAuth';
import { ukDate } from '@/lib/schedule';
import AdminShell from '../../AdminShell';
import PostEditor from '../PostEditor';

export const metadata = { title: 'New article | Admin', robots: { index: false, follow: false } };

export default async function NewPostPage() {
  await requireSignIn();

  return (
    <AdminShell active="blog" title="New article" back={{ href: '/admin/blog', label: 'All articles' }}>
      <PostEditor
        today={ukDate()}
        initial={{ slug: null, title: '', excerpt: '', content: '', date: ukDate(), status: 'draft' }}
      />
    </AdminShell>
  );
}
