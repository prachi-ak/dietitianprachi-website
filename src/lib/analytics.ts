// Google Analytics. Nothing is loaded from Google, and no cookie is set, until
// the visitor agrees.

export const GA_MEASUREMENT_ID = 'G-8FNHTPDSM6'; // public: it is visible in any page that uses it

const LIVE_HOST    = 'www.dietitianprachi.co.uk'; // so previews and local development are not counted
const CONSENT_KEY  = 'analytics-consent';
const CAMPAIGN_TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];

// Opens the cookie choice again, from the link in the footer
export const COOKIE_SETTINGS_EVENT = 'open-cookie-settings';

export type Consent = 'granted' | 'denied';

export function isMeasured(hostname: string, pathname: string): boolean {
  return hostname === LIVE_HOST && !/^\/admin(\/|$)/.test(pathname);
}

// Addresses can contain the chosen service, which may reveal a health condition,
// and booking references. Only campaign tags and the section are kept.
//
// This is applied when a page loads, so links to an address with private details
// must load a new page: use <a> or window.location, not <Link> or router.push.
export function addressForAnalytics(address: string): string {
  const url  = new URL(address);
  const kept = new URLSearchParams();
  for (const tag of CAMPAIGN_TAGS) {
    const value = url.searchParams.get(tag);
    if (value) kept.set(tag, value);
  }
  return `${url.origin}${url.pathname}${kept.size ? `?${kept}` : ''}${url.hash}`;
}

// Storage is unavailable in some private browsing modes
export function savedConsent(): Consent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(consent: Consent): void {
  try { localStorage.setItem(CONSENT_KEY, consent); } catch { /* ask again next time */ }
}

export function deleteAnalyticsCookies(): void {
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0];
    if (!/^_ga(_|$)/.test(name)) continue;
    const domains = ['', ...location.hostname.split('.').map((_, i, parts) => `; domain=.${parts.slice(i).join('.')}`)];
    for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}
