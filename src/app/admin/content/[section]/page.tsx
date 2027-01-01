import { notFound } from 'next/navigation';
import { requireSignIn } from '@/lib/adminAuth';
import { getLatestContent } from '@/lib/content';
import { contentSections, isSectionKey } from '@/lib/contentSchema';
import AdminShell from '../../AdminShell';
import SectionForm from './SectionForm';

export const metadata = { title: 'Edit text | Admin', robots: { index: false, follow: false } };

export default async function EditSectionPage({ params }: { params: Promise<{ section: string }> }) {
  await requireSignIn();
  const { section } = await params;
  if (!isSectionKey(section)) notFound();

  const { title, description, path, fields } = contentSections[section];
  const content = await getLatestContent();

  return (
    <AdminShell active="content" title={title} intro={description} back={{ href: '/admin/content', label: 'All website text' }}>
      <SectionForm key={section} section={section} fields={fields} initial={content[section]} path={path} />
    </AdminShell>
  );
}
