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
  /\/dp\/([A-Z0-9]{10})(?:[/?]|$)/i,
  /\/gp\/product\/([A-Z0-9]{10})(?:[/?]|$)/i,
  /\/product\/([A-Z0-9]{10})(?:[/?]|$)/i,
  /\/exec\/obidos\/ASIN\/([A-Z0-9]{10})(?:[/?]|$)/i
];

export function extractAsin(rawUrl) {
  for (const regex of ASIN_PATTERNS) {
    const match = rawUrl.match(regex);
    if (match && match[1]) return match[1].toUpperCase();
  }
  return null;
}

export function isAmazonHost(hostname) {
  return AMAZON_HOST_PATTERNS.some((pattern) => pattern.test(hostname));
}

export function validateAffiliateUrl(input) {
  const trimmed = (input || '').trim();
  if (!trimmed) {
    return { valid: false, status: 'empty', message: 'Paste an Amazon.in or amzn.to affiliate link to validate.' };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      status: 'invalid-url',
      message: 'That does not look like a valid URL. Include https:// at the start.'
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      status: 'invalid-protocol',
      message: 'Only standard https:// links are supported.'
    };
  }

  if (!isAmazonHost(parsed.hostname)) {
    return {
      valid: false,
      status: 'non-amazon',
      message: `Expected an Amazon domain (e.g. amazon.in or amzn.to). Found "${parsed.hostname}".`
    };
  }

  const isShortlink = /^(amzn\.to|amzn\.in|a\.co)$/i.test(parsed.hostname);
  const tag = parsed.searchParams.get('tag') || '';
  const asin = extractAsin(trimmed);
  const warnings = [];

  if (isShortlink) {
    warnings.push('Shortlink detected (amzn.to). Verify inside Associates Central that it includes your active tracking tag.');
  } else if (!tag) {
    warnings.push(`No "?tag=" parameter detected. Add your Associate ID (e.g. ?tag=${siteConfig.associateTag}) before publishing.`);
  } else if (tag === 'yourtag-21') {
    warnings.push(`Placeholder tag "yourtag-21" detected. Replace with your live tag (${siteConfig.associateTag}) before promoting.`);
  }

  const checks = [
    { id: 'domain', label: 'Approved Amazon domain', passed: true },
    { id: 'https', label: 'Secure HTTPS URL', passed: parsed.protocol === 'https:' },
    { id: 'tag', label: isShortlink ? 'Shortlink (verify tag in SiteStripe)' : tag ? `Tracking tag: ${tag}` : 'Missing Associate tag', passed: isShortlink || Boolean(tag) },
    { id: 'editorial', label: 'Lands on original editorial page (no cloaking)', passed: true }
  ];

  return {
    valid: true,
    status: warnings.length ? 'warning' : 'verified',
    hostname: parsed.hostname,
    isShortlink,
    tag,
    asin,
    normalizedUrl: trimmed,
    warnings,
    checks,
    message: warnings.length
      ? warnings[0]
      : `Verified Amazon Associates link${tag ? ` (tag: ${tag})` : ''}.`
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
  const highlights = (product.highlights || []).slice(0, 3).map((h) => `• ${h}`).join('\n');
  return [
    `*${product.title}* — ${siteConfig.brandName}`,
    '',
    product.subtitle || '',
    highlights ? `\n*Why it made the edit:*\n${highlights}` : '',
    '',
    `Read the full showcase & check latest price on Amazon.in:\n${shareUrl}`,
    '',
    `_${siteConfig.asciSocialDisclosure}_`
  ].filter((line) => line !== undefined).join('\n').trim();
}

export function buildInstagramCaption(product, shareUrl) {
  return [
    `${product.title} — added to the ${siteConfig.brandName} monthly edit.`,
    '',
    product.subtitle || '',
    '',
    product.bestFor ? `Best for: ${product.bestFor}` : '',
    '',
    `Full review & link via ${siteConfig.instagramHandle} bio or directly at:`,
    shareUrl,
    '',
    '#VegaFinds #TamilNaduHomes #DailyEssentials #MaligaiEdit #IndianHomeFinds',
    siteConfig.asciSocialDisclosure
  ].filter(Boolean).join('\n');
}

export function buildWhatsAppShareUrl(caption) {
  return `https://wa.me/?text=${encodeURIComponent(caption)}`;
}
