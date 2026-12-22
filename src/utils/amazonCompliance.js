import { siteConfig } from '../data/siteConfig.js';

const AMAZON_HOST_PATTERNS = [
  /(^|\.)amazon\.in$/i,
  /(^|\.)amazon\.com$/i,
  /(^|\.)amazon\.co\.uk$/i,
  /(^|\.)amazon\.ca$/i,
  /(^|\.)amazon\.de$/i,
  /(^|\.)amazon\.ae$/i,
  /(^|\.)amazon\.sg$/i,
  /^amzn\.to$/i,
  /^amzn\.in$/i,
  /^a\.co$/i
];

const ASIN_PATTERNS = [
  /\/dp\/([A-Z0-9]{10})(?:[/?#]|$)/i,
  /\/gp\/product\/([A-Z0-9]{10})(?:[/?#]|$)/i,
  /\/gp\/aw\/d\/([A-Z0-9]{10})(?:[/?#]|$)/i,
  /\/product\/([A-Z0-9]{10})(?:[/?#]|$)/i,
  /\/exec\/obidos\/ASIN\/([A-Z0-9]{10})(?:[/?#]|$)/i
];

/**
 * Extracts the first usable URL even if the user pasted full share text from
 * the Amazon mobile app (e.g. "Deal: Tata Tea https://amzn.in/d/abc1234")
 * or omitted "https://" (e.g. "www.amazon.in/dp/B0...").
 */
export function extractFirstUrl(input) {
  const raw = (input || '').trim();
  if (!raw) return '';

  const httpMatch = raw.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/i);
  if (httpMatch) {
    return httpMatch[0].replace(/[).,;!?]+$/, '');
  }

  const bareMatch = raw.match(/(?:www\.|m\.)?(?:amazon\.[a-z.]+|amzn\.to|amzn\.in|a\.co)\/[^\s<>"{}|\\^`[\]]*/i);
  if (bareMatch) {
    return `https://${bareMatch[0].replace(/[).,;!?]+$/, '')}`;
  }

  return raw;
}

export function extractAsin(rawUrl) {
  const url = extractFirstUrl(rawUrl);
  for (const regex of ASIN_PATTERNS) {
    const match = url.match(regex);
    if (match && match[1]) return match[1].toUpperCase();
  }
  return null;
}

export function isAmazonHost(hostname) {
  return AMAZON_HOST_PATTERNS.some((pattern) => pattern.test(hostname));
}

export function isAmazonShortHost(hostname) {
  return /^(amzn\.to|amzn\.in|a\.co)$/i.test(hostname);
}

export function validateAffiliateUrl(input) {
  const extracted = extractFirstUrl(input);
  if (!extracted) {
    return { valid: false, status: 'empty', message: 'Paste an Amazon.in, amzn.to, or amzn.in link.' };
  }

  let parsed;
  try {
    parsed = new URL(extracted);
  } catch {
    return {
      valid: false,
      status: 'invalid-url',
      message: 'That does not look like a valid Amazon link. Copy the full link from Amazon and paste it here.'
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      status: 'invalid-protocol',
      message: 'Only standard https:// Amazon links are supported.'
    };
  }

  if (!isAmazonHost(parsed.hostname)) {
    return {
      valid: false,
      status: 'non-amazon',
      message: `Please paste an Amazon link (amazon.in, amzn.to, or amzn.in). Found "${parsed.hostname}".`
    };
  }

  const isShortlink = isAmazonShortHost(parsed.hostname);
  const isAppShareShortlink = /^amzn\.in$/i.test(parsed.hostname);
  const tag = parsed.searchParams.get('tag') || '';
  const asin = extractAsin(extracted);
  const warnings = [];
  let effectiveTag = tag;

  if (isAppShareShortlink) {
    warnings.push(
      `Amazon app shortlink (amzn.in) detected. Note: regular Amazon app "Share" links usually do NOT include your affiliate tag (${siteConfig.associateTag}). For commissions, use your SiteStripe link (amzn.to or full URL with ?tag=${siteConfig.associateTag}).`
    );
  } else if (isShortlink) {
    // SiteStripe amzn.to / a.co links carry the tag server-side on Amazon's redirect
  } else if (!tag) {
    effectiveTag = siteConfig.associateTag;
    warnings.push(
      `No tracking tag found — we automatically attached your store ID (${siteConfig.associateTag}).`
    );
  } else if (tag === 'yourtag-21') {
    effectiveTag = siteConfig.associateTag;
    warnings.push(
      `Placeholder tag replaced automatically with your live store ID (${siteConfig.associateTag}).`
    );
  }

  const checks = [
    { id: 'domain', label: 'Approved Amazon domain', passed: true },
    { id: 'https', label: 'Secure HTTPS URL', passed: parsed.protocol === 'https:' },
    {
      id: 'tag',
      label: isAppShareShortlink
        ? 'Use SiteStripe link to earn commission'
        : isShortlink
          ? 'Shortlink (tag managed by Amazon SiteStripe)'
          : `Tracking tag: ${effectiveTag}`,
      passed: !isAppShareShortlink && Boolean(effectiveTag || isShortlink)
    },
    { id: 'editorial', label: 'Compliant referral page (no blind redirect)', passed: true }
  ];

  let message;
  if (isAppShareShortlink) {
    message = warnings[0];
  } else if (isShortlink) {
    message = `Ready! Valid Amazon shortlink (${parsed.hostname}).`;
  } else if (!tag || tag === 'yourtag-21') {
    message = warnings[0];
  } else {
    message = `Verified affiliate link (tag: ${effectiveTag}).`;
  }

  return {
    valid: true,
    status: warnings.length ? 'warning' : 'verified',
    hostname: parsed.hostname,
    isShortlink,
    isAppShareShortlink,
    tag: effectiveTag,
    originalTag: tag,
    asin,
    normalizedUrl: extracted,
    warnings,
    checks,
    message
  };
}

export function slugify(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64) || 'curated-find';
}

export function buildWhatsAppCaption(product, shareUrl) {
  const title = (product.title || 'Recommended product').trim();
  return [
    `*${title}*`,
    '',
    `Open here to check the latest price & details on Amazon.in:`,
    shareUrl,
    '',
    `_${siteConfig.disclosureShort}_`
  ].join('\n');
}

export function buildInstagramCaption(product, shareUrl) {
  return [
    `${product.title} — recommended by ${siteConfig.brandName}.`,
    '',
    shareUrl,
    '',
    '#VegaFinds #TamilNaduHomes #DailyEssentials',
    siteConfig.asciSocialDisclosure
  ].filter(Boolean).join('\n');
}

export function buildWhatsAppShareUrl(caption) {
  return `https://wa.me/?text=${encodeURIComponent(caption)}`;
}
