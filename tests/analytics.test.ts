import { describe, expect, it } from 'vitest';
import { addressForAnalytics, isMeasured } from '@/lib/analytics';

describe('isMeasured', () => {
  it('only counts the public pages of the live website', () => {
    expect(isMeasured('www.dietitianprachi.co.uk', '/')).toBe(true);
    expect(isMeasured('www.dietitianprachi.co.uk', '/administration')).toBe(true);
    expect(isMeasured('www.dietitianprachi.co.uk', '/admin')).toBe(false);
    expect(isMeasured('www.dietitianprachi.co.uk', '/admin/blog')).toBe(false);
    expect(isMeasured('localhost', '/')).toBe(false);
    expect(isMeasured('dietitianprachi-website.vercel.app', '/')).toBe(false);
  });
});

describe('addressForAnalytics', () => {
  it('hides the chosen service and booking references', () => {
    expect(addressForAnalytics('https://site.test/book?service=oncology-initial')).toBe('https://site.test/book');
    expect(addressForAnalytics('https://site.test/book/success?session_id=cs_1&booking=abc')).toBe('https://site.test/book/success');
  });

  it('keeps campaign tags', () => {
    expect(addressForAnalytics('https://site.test/?utm_source=insta&service=x')).toBe('https://site.test/?utm_source=insta');
  });

  it('leaves ordinary addresses as they are', () => {
    for (const address of ['https://site.test/', 'https://site.test/#faq', 'https://site.test/blog/a-post']) {
      expect(addressForAnalytics(address)).toBe(address);
    }
  });
});
