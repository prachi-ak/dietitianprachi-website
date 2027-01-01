import type { SiteContent } from '@/data/content';

export default function HowItWorks({ steps }: SiteContent['howItWorks']) {
  return (
    <section className="py-16 md:py-24 bg-white border-t border-sage-100">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="section-heading text-4xl mb-4">How It Works</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-10">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col items-start">
              <span aria-hidden="true" className="font-serif text-5xl text-sage-200 leading-none mb-4 select-none">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="font-serif text-sage-800 text-lg mb-3">{step.title}</p>
              <p className="font-sans text-sage-600 text-sm leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
