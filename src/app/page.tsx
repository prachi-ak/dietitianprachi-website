import type { Metadata } from 'next';
import Navbar        from '@/components/Navbar';
import Hero          from '@/components/Hero';
import About         from '@/components/About';
import Services      from '@/components/Services';
import HowItWorks    from '@/components/HowItWorks';
import Blog          from '@/components/Blog';
import Testimonials  from '@/components/Testimonials';
import FAQ           from '@/components/FAQ';
import Contact       from '@/components/Contact';
import Footer        from '@/components/Footer';
import { getContent, getPublishedPosts, listServices } from '@/lib/content';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function Home() {
  const [content, posts] = await Promise.all([getContent(), getPublishedPosts()]);

  return (
    <main>
      <Navbar />
      <Hero content={content.hero} />
      <About about={content.about} approach={content.approach} conditions={content.conditions.items} />
      <HowItWorks {...content.howItWorks} />
      <Services intro={content.services.intro} services={listServices(content)} programme={content.programme} />
      <Blog posts={posts.slice(0, 3)} />
      <Testimonials {...content.testimonials} />
      <FAQ {...content.faqs} />
      <Contact content={content.contact} />
      <Footer />
    </main>
  );
}
