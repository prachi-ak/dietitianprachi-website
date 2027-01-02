import Link from 'next/link';
import Image from 'next/image';
import { Linkedin, Instagram } from 'lucide-react';
import { getContent } from '@/lib/content';
import CookieSettingsButton from './CookieSettingsButton';

export default async function Footer() {
  const { contact } = await getContent();

  return (
    <footer className="bg-sage-900 text-white py-10 md:py-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-8 md:gap-10 mb-8 md:mb-10">
          <div>
            <div className="inline-block bg-white/95 rounded-xl px-3 py-2 mb-3">
              <Image
                src="/logo.png"
                alt="Prachi — The Integrative Dietitian"
                width={130}
                height={65}
                className="h-14 w-auto object-contain"
              />
            </div>
            <p className="font-sans text-sage-300 text-sm leading-relaxed">
              {contact.footerText}
            </p>
            <p className="font-sans text-sage-400 text-xs mt-3">
              {contact.footerMemberships}
            </p>
          </div>

          <div>
            <p className="font-sans text-xs uppercase tracking-widest text-sage-400 mb-4">Navigation</p>
            <ul className="flex flex-col gap-2.5">
              {[
                { href: '/#about',    label: 'About' },
                { href: '/#services', label: 'Services' },
                { href: '/blog',     label: 'Blog' },
                { href: '/#faq',      label: 'FAQ' },
                { href: '/#contact',  label: 'Contact' },
                { href: '/book',     label: 'Book Now' },
              ].map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="font-sans text-sm text-sage-300 hover:text-white transition-colors"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-sans text-xs uppercase tracking-widest text-sage-400 mb-4">Connect</p>
            <div className="flex gap-3">
              <a
                href={contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-sage-700 flex items-center justify-center hover:border-sage-400 hover:bg-sage-800 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin size={15} />
              </a>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-sage-700 flex items-center justify-center hover:border-sage-400 hover:bg-sage-800 transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={15} />
              </a>
            </div>

            <div className="mt-6">
              <Link
                href="/book"
                className="inline-block bg-sage-600 hover:bg-sage-700 text-white px-6 py-2.5 rounded text-sm font-sans transition-colors"
              >
                Book a Consultation
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-sage-800 pt-6 space-y-3">
          <p className="font-sans text-xs text-sage-400 text-center">
            Prachi Acharekar &nbsp;&bull;&nbsp; HCPC Registered Dietitian &nbsp;&bull;&nbsp;
            Online Consultations Across the UK &amp; Internationally (where appropriate) &nbsp;&bull;&nbsp;
            Face-to-Face Consultations in Selected London Locations
          </p>
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="font-sans text-xs text-sage-400">
              &copy; {new Date().getFullYear()} Prachi Acharekar trading as The Integrative Dietitian. All rights reserved.
            </p>
            <div className="flex items-center gap-4 font-sans text-xs text-sage-400">
              <Link href="/terms"   className="hover:text-sage-300 transition-colors">Terms &amp; Conditions</Link>
              <span>&bull;</span>
              <Link href="/privacy" className="hover:text-sage-300 transition-colors">Privacy Policy</Link>
              <span>&bull;</span>
              <CookieSettingsButton className="hover:text-sage-300 transition-colors" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
