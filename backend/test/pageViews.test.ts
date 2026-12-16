import { describe, expect, it } from 'vitest';
import { isHumanUserAgent } from '../src/services/institution.service.js';

describe('page view counting', () => {
  it('counts real browsers', () => {
    expect(isHumanUserAgent('Mozilla/5.0 (Linux; Android 14; SM-A146B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36')).toBe(true);
    expect(isHumanUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1')).toBe(true);
  });

  it('ignores crawlers, link previews, headless browsers and scripts', () => {
    for (const ua of [
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
      'WhatsApp/2.23.20.0 A',
      'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0 Safari/537.36',
      'curl/8.4.0',
      'python-requests/2.31.0',
    ])
      expect(isHumanUserAgent(ua), ua).toBe(false);
    expect(isHumanUserAgent(undefined)).toBe(false);
    expect(isHumanUserAgent('')).toBe(false);
  });
});
