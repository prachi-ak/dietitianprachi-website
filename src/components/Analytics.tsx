'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import {
  COOKIE_SETTINGS_EVENT, GA_MEASUREMENT_ID, addressForAnalytics, deleteAnalyticsCookies, isMeasured, saveConsent, savedConsent,
  type Consent,
} from '@/lib/analytics';

declare global {
  interface Window { dataLayer?: unknown[] }
}

function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer ?? [];
  // Google's script only accepts the arguments object itself, not an array
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

export default function Analytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent | null>(null);
  const [asking,  setAsking]  = useState(false);
  const [measured, setMeasured] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    const saved = savedConsent();
    setConsent(saved);
    setAsking(saved === null);
    const reopen = () => setAsking(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  useEffect(() => { setMeasured(isMeasured(window.location.hostname, pathname)); }, [pathname]);

  useEffect(() => {
    if (consent !== 'granted' || !isMeasured(window.location.hostname, pathname)) return;
    // Google's script reads the address bar itself, so private details have to be
    // gone from it before the script starts
    const address = addressForAnalytics(window.location.href);
    if (address !== window.location.href) window.history.replaceState(window.history.state, '', address);

    if (started.current) return; // Google's script notices later page changes by itself
    started.current = true;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    });
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID, { allow_google_signals: false });
  }, [consent, pathname]);

  function choose(choice: Consent) {
    saveConsent(choice);
    setAsking(false);
    if (choice === 'denied' && consent === 'granted') {
      deleteAnalyticsCookies();
      window.location.reload(); // the only sure way to stop a script that is already running
      return;
    }
    setConsent(choice);
  }

  if (!measured) return null;

  return (
    <>
      {consent === 'granted' && (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
      )}
      {/* Space at the end of the page, so the choice never covers a button */}
      {asking && <div aria-hidden="true" className="h-44 sm:h-20" />}
      {asking && (
        <section
          aria-label="Cookie choice"
          className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-sage-200 shadow-lg px-6 py-4"
        >
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="font-sans text-sm text-sage-700 leading-relaxed flex-1">
              May we use Google Analytics cookies to see how the website is used? They are only set if you accept.{' '}
              <Link href="/privacy#cookies" className="underline hover:text-sage-900">Privacy policy</Link>
            </p>
            <div className="flex gap-3">
              <button type="button" onClick={() => choose('denied')}  className="btn-outline py-2 px-5">Reject</button>
              <button type="button" onClick={() => choose('granted')} className="btn-outline py-2 px-5">Accept</button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
