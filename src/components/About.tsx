import Image from 'next/image';
import Paragraphs from './Paragraphs';
import type { SiteContent } from '@/data/content';

// One per pillar, in the order they are listed in the content
const PILLAR_ICONS = [
  '/icons/nutrition.png',
  '/icons/exercise.png',
  '/icons/sleep.png',
  '/icons/wellbeing.png',
  '/icons/behaviour-change.png',
];

interface Props {
  about:      SiteContent['about'];
  approach:   SiteContent['approach'];
  conditions: SiteContent['conditions']['items'];
}

export default function About({ about, approach, conditions }: Props) {
  return (
    <section id="about" className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">

        {/* Top grid: Meet Prachi | Approach + Blueprint */}
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-start">

          {/* ── Left: Meet Prachi ── */}
          <div>
            <p className="section-label">About</p>
            <h2 className="section-heading text-4xl mb-1 text-left">{about.name}</h2>
            <p className="font-sans text-sage-600 text-base mb-1">{about.role}</p>
            <p className="font-sans text-sage-600 text-sm mb-8">
              {about.summary.replaceAll(' | ', '\u00a0\u00a0|\u00a0\u00a0')}
            </p>

            <div className="mb-8 rounded-2xl overflow-hidden border border-sage-100 shadow-sm">
              <Image
                src="/website-pic1.jpg"
                alt="Prachi Acharekar"
                width={600}
                height={800}
                className="w-full h-auto object-cover object-top"
              />
            </div>

            <div className="mb-10">
              <Paragraphs text={about.bio} className="font-sans text-sage-700 text-base leading-relaxed" />
            </div>

            <h3 className="font-serif text-xl text-sage-800 mb-4">
              {about.experienceHeading}
            </h3>
            <Paragraphs text={about.experience} className="font-sans text-sage-700 text-base leading-relaxed" />

            <div className="mt-10 pt-6 border-t border-sage-100">
              <p className="font-sans text-xs uppercase tracking-widest text-sage-600 mb-4">
                Registered With
              </p>
              <div className="flex flex-wrap items-center gap-6">
                <Image src="/hcpc-logo.png"            alt="HCPC Health and Care Professions Council" width={100} height={40} className="h-9 w-auto object-contain" />
                <Image src="/bda-logo.png"             alt="BDA The Association of UK Dietitians"     width={100} height={40} className="h-9 w-auto object-contain" />
                <Image src="/trust-dietitian-logo.jpg" alt="Trust a Dietitian"                        width={60}  height={60} className="h-10 w-auto object-contain" />
              </div>
            </div>
          </div>

          {/* ── Right: Approach + Blueprint ── */}
          <div>
            <p className="section-label">My Approach</p>
            <h3 className="font-serif text-3xl text-sage-800 leading-snug mb-5">
              {approach.heading}
            </h3>
            <div className="mb-8">
              <Paragraphs text={approach.intro} className="font-sans text-sage-700 text-base leading-relaxed" />
            </div>

            {/* Blueprint image — between approach paragraph and blueprint heading */}
            <div className="rounded-xl overflow-hidden border border-sage-100 mb-10">
              <Image
                src="/health-blueprint.png"
                alt="The Integrative Health Blueprint"
                width={600}
                height={600}
                className="w-full h-auto object-contain"
              />
            </div>

            <h3 className="font-serif text-2xl text-sage-800 mb-4">
              {approach.blueprintHeading}
            </h3>
            <div className="mb-8">
              <Paragraphs text={approach.blueprintIntro} className="font-sans text-sage-700 text-base leading-relaxed" />
            </div>

            {/* Blueprint pillars with icons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
              {approach.pillars.map((p, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <Image src={PILLAR_ICONS[i]} alt="" width={40} height={40} className="w-10 h-10 flex-shrink-0 object-contain" />
                  <div>
                    <p className="font-serif text-sage-800 text-sm mb-0.5">{p.title}</p>
                    <p className="font-sans text-sage-600 text-sm leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="font-sans text-sage-700 text-base leading-relaxed border-l-2 border-sage-300 pl-4 italic">
              {approach.closing}
            </p>
          </div>
        </div>

        {/* ── Conditions I Support ── */}
        <div className="mt-16 md:mt-24 pt-12 md:pt-16 border-t border-sage-100">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="section-heading text-4xl">Conditions I Support</h2>
          </div>

          {/* Detailed categories */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-5">
            {conditions.filter((c) => c.items.length > 0).map((c) => (
              <div key={c.category} className="bg-sage-50 border border-sage-100 rounded-lg p-5">
                <p className="font-serif text-sage-800 text-base mb-3">{c.category}</p>
                <ul className="space-y-1.5">
                  {c.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 font-sans text-sm text-sage-600">
                      <span className="text-sage-600 flex-shrink-0 mt-1 text-xs">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Standalone categories */}
          <div className="flex flex-wrap gap-3">
            {conditions.filter((c) => c.items.length === 0).map((c) => (
              <div key={c.category} className="bg-sage-50 border border-sage-100 rounded-lg px-5 py-3">
                <p className="font-serif text-sage-800 text-base">{c.category}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Why Clients Choose to Work With Me ── */}
        <div className="mt-14 md:mt-20 pt-12 md:pt-16 border-t border-sage-100">
          <div className="text-center mb-10">
            <h2 className="section-heading text-4xl">Why Clients Choose to Work With Me</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 max-w-3xl mx-auto">
            {about.whyChoose.map((item) => (
              <div key={item} className="flex items-start gap-3">
                <span className="text-sage-600 font-bold flex-shrink-0">✔</span>
                <span className="font-sans text-sage-700 text-base">{item}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
