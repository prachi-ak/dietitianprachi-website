import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPublishedPosts } from '@/lib/content';
import { formatPostDate, readTime } from '@/lib/article';
import { ARTICLE_STYLES } from '@/components/articleStyles';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ChevronLeft } from 'lucide-react';

export async function generateStaticParams() {
  return (await getPublishedPosts()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = (await getPublishedPosts()).find((b) => b.slug === slug);
  if (!post) return {};
  return {
    title:       `${post.title} | Dietitian Prachi`,
    description: post.excerpt,
    alternates:  { canonical: `/blog/${post.slug}` },
    openGraph:   { title: post.title, description: post.excerpt, type: 'article' as const, url: `/blog/${post.slug}` },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = (await getPublishedPosts()).find((b) => b.slug === slug);
  if (!post) notFound();

  return (
    <>
      <Navbar />
      <main className="pt-24 pb-24 bg-white min-h-screen">
        <div className="max-w-2xl mx-auto px-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-sans text-sm text-sage-600 hover:text-sage-700 mb-8 transition-colors"
          >
            <ChevronLeft size={14} /> All articles
          </Link>

          <div className="flex items-center gap-3 mb-4 font-sans text-xs text-sage-600">
            <span>{formatPostDate(post.date)}</span>
            <span>·</span>
            <span>{readTime(post.content)}</span>
          </div>

          <h1 className="font-serif text-4xl text-sage-900 mb-10 leading-snug">
            {post.title}
          </h1>

          <div
            className={ARTICLE_STYLES}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          <div className="mt-14 pt-10 border-t border-sage-100">
            <p className="font-sans text-sm text-sage-600 mb-4">
              Written by Prachi Acharekar, HCPC Registered Dietitian
            </p>
            <Link href="/book" className="btn-primary text-sm py-2.5 px-6">
              Book a Consultation
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
