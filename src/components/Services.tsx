import Link from 'next/link';
import Image from 'next/image';
import Paragraphs from './Paragraphs';
import type { SiteContent } from '@/data/content';
import type { Service } from '@/lib/content';
import { Clock, CheckCircle2, Info } from 'lucide-react';

const paidGroups = [
  { key: 'general',  label: 'Personalised Nutrition & Lifestyle Support',                    image: null },
  { key: 'oncology', label: 'Specialist Cancer (Oncology) Nutrition & Lifestyle Support',    image: '/cancer-image.png' },
] as const;

interface Props {
  intro:     string;
  services:  Service[];
  programme: SiteContent['programme'];
}

export default function Services({ intro, services, programme }: Props) {
  const discoveryCall = services.find((s) => s.group === 'discovery');

  return (
    <section id="services" className="py-16 md:py-24 bg-sage-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-10 md:mb-16">
          <p className="section-label">Services</p>
          <h2 className="section-heading text-4xl mb-4">How We Work Together</h2>
          <p className="font-sans text-sage-600 max-w-xl mx-auto text-base leading-relaxed">
            {intro}
          </p>
        </div>

        {/* Free discovery call */}
        {discoveryCall && (
          <div className="bg-sage-800 rounded-lg p-6 md:p-8 mb-10 md:mb-14 flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="flex-1">
              <span className="inline-block font-sans text-xs tracking-widest uppercase bg-white/10 text-sage-100 px-3 py-1 rounded-full mb-3">
                Not sure where to begin?
              </span>
              <p className="font-serif text-white text-2xl mb-2">{discoveryCall.name}</p>
              <div className="flex items-center gap-1.5 text-sage-300 mb-3">
                <Clock size={13} />
                <span className="font-sans text-sm">{discoveryCall.duration}</span>
              </div>
              <p className="font-sans text-sage-200 text-base leading-relaxed max-w-lg">
                {discoveryCall.description}
              </p>
            </div>
            <Link
              href={`/book?service=${discoveryCall.id}`}
              className="flex-shrink-0 text-center py-3 px-8 rounded text-sm font-sans tracking-wide bg-white text-sage-800 hover:bg-sage-50 transition-colors"
            >
              Book Free Call
            </Link>
          </div>
        )}

        {/* Paid service groups */}
        <div className="space-y-12 md:space-y-16">
          {paidGroups.map((group) => {
            const groupServices = services.filter((s) => s.group === group.key);
            const initialService = groupServices.find((s) => s.id.endsWith('-initial'));

            return (
              <div key={group.key}>
                <h3 className="font-serif text-2xl text-sage-800 mb-8 pb-4 border-b border-sage-200">
                  {group.label}
                </h3>

                {/* Lifestyle image sits under the general group heading */}
                {group.key === 'general' && (
                  <div className="rounded-2xl overflow-hidden mb-8 shadow-sm">
                    <Image
                      src="/lifestyle-pic.png"
                      alt="Personalised nutrition and lifestyle support"
                      width={1200}
                      height={500}
                      className="w-full h-56 md:h-72 object-cover object-center"
                    />
                  </div>
                )}

                {group.image && (
                  <div className="rounded-xl overflow-hidden mb-8 shadow-sm">
                    <Image
                      src={group.image}
                      alt={group.label}
                      width={1200}
                      height={800}
                      className="w-full h-auto"
                    />
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                  {groupServices.map((s) => (
                    <div
                      key={s.id}
                      className="bg-white rounded-lg p-8 flex flex-col border border-sage-100 hover:shadow-md transition-shadow"
                    >
                      <p className="font-serif text-sage-800 text-xl mb-2">{s.name}</p>

                      <div className="flex items-center gap-1.5 text-sage-600 mb-4">
                        <Clock size={13} />
                        <span className="font-sans text-sm">{s.duration}</span>
                      </div>

                      <div className="mb-5">
                        <span className="font-serif text-3xl text-sage-700">£{s.price}</span>
                      </div>

                      <p className="font-sans text-sage-600 text-base leading-relaxed mb-6">
                        {s.description}
                      </p>

                      <ul className="space-y-2.5 mb-8 flex-1">
                        {s.features.map((f, fi) => (
                          <li key={fi} className="flex items-start gap-2.5">
                            <CheckCircle2 size={15} className="text-sage-400 flex-shrink-0 mt-0.5" />
                            <span className="font-sans text-sm text-sage-700">{f}</span>
                          </li>
                        ))}
                      </ul>

                      <Link
                        href={`/book?service=${s.id}`}
                        className="text-center py-3 px-6 rounded text-sm font-sans tracking-wide transition-colors bg-sage-600 hover:bg-sage-700 text-white"
                      >
                        Book Now
                      </Link>
                    </div>
                  ))}
                </div>

                {initialService?.conditions && (
                  <div className="mt-6 bg-white border border-sage-100 rounded-lg p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Info size={15} className="text-sage-400 flex-shrink-0" />
                      <p className="font-sans text-base font-medium text-sage-700">
                        Conditions supported include:
                      </p>
                    </div>
                    <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-2">
                      {initialService.conditions.map((c, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-sage-600 mt-1.5 text-xs">–</span>
                          <span className="font-sans text-sm text-sage-600">{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 3-Month Integrative Health Blueprint Programme */}
        <div className="mt-16 md:mt-24">
          <div className="rounded-2xl overflow-hidden mb-10 shadow-sm">
            <Image
              src="/blueprint-banner.png"
              alt="The Integrative Health Blueprint Programme"
              width={1200}
              height={800}
              className="w-full h-auto"
            />
          </div>

          <div className="bg-white border border-sage-100 rounded-xl p-8 md:p-12">
            <span className="inline-block font-sans text-xs tracking-widest uppercase bg-sage-100 text-sage-700 px-3 py-1 rounded-full mb-4">
              Signature Programme
            </span>
            <h3 className="font-serif text-3xl text-sage-800 mb-2">
              {programme.title}
            </h3>
            <p className="font-sans text-sage-600 text-sm mb-6">{programme.subtitle}</p>

            <div className="mb-8">
              <Paragraphs text={programme.intro} className="font-sans text-sage-600 text-base leading-relaxed max-w-3xl" />
            </div>

            <div className="grid md:grid-cols-2 gap-10 mb-10">
              <div>
                <p className="font-sans text-xs uppercase tracking-widest text-sage-600 mb-4">What&apos;s Included</p>
                <ul className="space-y-2.5">
                  {programme.included.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 size={15} className="text-sage-400 flex-shrink-0 mt-0.5" />
                      <span className="font-sans text-sm text-sage-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-sans text-xs uppercase tracking-widest text-sage-600 mb-4">Pillars of Health</p>
                <ul className="space-y-2.5">
                  {programme.pillars.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 size={15} className="text-sage-400 flex-shrink-0 mt-0.5" />
                      <span className="font-sans text-sm text-sage-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mb-10">
              <p className="font-sans text-xs uppercase tracking-widest text-sage-600 mb-4">Who Is This Programme For?</p>
              <p className="font-sans text-sm text-sage-600 leading-relaxed mb-3">This programme is ideal for individuals who:</p>
              <ul className="space-y-2.5">
                {programme.idealFor.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 size={15} className="text-sage-400 flex-shrink-0 mt-0.5" />
                    <span className="font-sans text-sm text-sage-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-sage-100 pt-8">
              <div className="mb-6">
                <Paragraphs text={programme.nextSteps} className="font-sans text-sage-600 text-sm leading-relaxed" />
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/book?service=discovery-call"
                  className="py-3 px-7 rounded text-sm font-sans tracking-wide bg-sage-800 hover:bg-sage-700 text-white transition-colors"
                >
                  Book a Complimentary Discovery Call
                </Link>
                <Link
                  href="/#contact"
                  className="py-3 px-7 rounded text-sm font-sans tracking-wide border border-sage-300 text-sage-700 hover:border-sage-400 transition-colors"
                >
                  Send an Enquiry
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
