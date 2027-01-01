import Link from 'next/link';
import { requireSignIn } from '@/lib/adminAuth';
import { contentSections } from '@/lib/contentSchema';
import AdminShell from '../AdminShell';

export const metadata = { title: 'Website text | Admin', robots: { index: false, follow: false } };

export default async function ContentPage() {
  await requireSignIn();

  return (
    <AdminShell active="content" title="Website text" intro="Choose a part of the website to edit. Changes appear on the website a few seconds after you save.">
      <div className="grid sm:grid-cols-2 gap-4">
        {Object.entries(contentSections).map(([key, section]) => (
          <Link
            key={key}
            href={`/admin/content/${key}`}
            className="bg-white border border-sage-100 hover:border-sage-400 rounded-lg p-5 transition-colors"
          >
            <p className="font-serif text-sage-800 text-lg mb-1">{section.title}</p>
            <p className="font-sans text-sm text-sage-600">{section.description}</p>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
