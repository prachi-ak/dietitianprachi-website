import type { ReactNode } from 'react';
import Link from 'next/link';
import { adminLogout } from './actions';

const TABS = [
  { key: 'bookings', href: '/admin',         label: 'Bookings' },
  { key: 'content',  href: '/admin/content', label: 'Website text' },
  { key: 'blog',     href: '/admin/blog',    label: 'Blog' },
] as const;

interface Props {
  active:   (typeof TABS)[number]['key'];
  title:    string;
  intro?:   string;
  back?:    { href: string; label: string };
  action?:  ReactNode;
  children: ReactNode;
}

export default function AdminShell({ active, title, intro, back, action, children }: Props) {
  return (
    <div className="min-h-screen bg-sage-50">
      <header className="bg-white border-b border-sage-100">
        <div className="max-w-5xl mx-auto px-6 flex flex-wrap items-center justify-between gap-x-6">
          <nav aria-label="Admin" className="flex gap-6 font-sans text-sm">
            {TABS.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={tab.key === active ? 'page' : undefined}
                className={`py-4 border-b-2 transition-colors ${
                  tab.key === active
                    ? 'border-sage-600 text-sage-900'
                    : 'border-transparent text-sage-600 hover:text-sage-800'
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-5 font-sans text-sm text-sage-600 py-2">
            <a href="/" target="_blank" className="hover:text-sage-800 transition-colors">View website</a>
            <form action={adminLogout}>
              <button type="submit" className="hover:text-sage-800 transition-colors">Sign out</button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {back && (
          <Link href={back.href} className="inline-block font-sans text-sm text-sage-600 hover:text-sage-800 mb-4 transition-colors">
            &larr; {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="font-serif text-2xl text-sage-900 text-left">{title}</h1>
            {intro && <p className="font-sans text-sm text-sage-600 mt-1 max-w-2xl">{intro}</p>}
          </div>
          {action}
        </div>
        {children}
      </main>
    </div>
  );
}
