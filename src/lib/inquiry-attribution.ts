declare const __INQUIRY_BLOG_PATHS__: readonly string[];

const EXTERNAL_SOURCES = {
  google: /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/,
  bing: /(^|\.)bing\.com$/,
  pinterest: /(^|\.)(pinterest\.[a-z]{2,3}(\.[a-z]{2})?|pin\.it)$/,
  instagram: /(^|\.)instagram\.com$/,
  chatgpt: /(^|\.)chatgpt\.com$/,
  perplexity: /(^|\.)perplexity\.ai$/,
};

const SITE_SOURCES = [
  'about',
  'blog',
  'commissions',
  'contact',
  'gallery',
  'home',
  'visit',
  'workshop',
];

const KNOWN_SOURCES = new Set([
  ...SITE_SOURCES,
  ...Object.keys(EXTERNAL_SOURCES),
  'direct',
  'other-external',
  'other-site-page',
]);

const SITE_REFERRER_PAGES = new Set([
  ...SITE_SOURCES.map((section) => (section === 'home' ? '/' : `/${section}/`)),
  ...__INQUIRY_BLOG_PATHS__,
  '/image-license/',
  '/privacy-policy/',
  '/terms-of-service/',
]);

export function inquirySource(value: unknown): string {
  return typeof value === 'string' && KNOWN_SOURCES.has(value) ? value : 'unknown';
}

export function inquiryReferrerPage(value: unknown, galleryPaths: readonly string[]) {
  if (typeof value === 'string' && (SITE_REFERRER_PAGES.has(value) || galleryPaths.includes(value))) {
    return value;
  }
}

export function classifyInquirySource(
  page: URL,
  referrer: string,
  galleryPaths: readonly string[],
): { referralSource: string; referrerPage?: string } {
  const campaign = page.searchParams.get('utm_source')?.toLowerCase() ?? '';
  const campaignSource = Object.hasOwn(EXTERNAL_SOURCES, campaign) ? campaign : undefined;
  if (!referrer) return { referralSource: campaignSource ?? 'direct' };

  let from: URL;
  try {
    from = new URL(referrer);
  } catch {
    return { referralSource: campaignSource ?? 'unknown' };
  }
  if (from.origin === page.origin) {
    const section = from.pathname.split('/')[1] || 'home';
    return {
      referralSource: campaignSource ?? (SITE_SOURCES.includes(section) ? section : 'other-site-page'),
      referrerPage: inquiryReferrerPage(from.pathname, galleryPaths),
    };
  }

  const externalSource = Object.entries(EXTERNAL_SOURCES).find(([, host]) => host.test(from.hostname));
  return { referralSource: campaignSource ?? externalSource?.[0] ?? 'other-external' };
}
