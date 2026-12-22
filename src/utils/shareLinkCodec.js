import { siteConfig } from '../data/siteConfig.js';
import { extractAsin, isAmazonHost, slugify } from './amazonCompliance.js';
import { detectCategory, detectPackContext, extractProductNameFromUrl, inferValueTier } from './autoProductWriter.js';

/**
 * Strips bloated Amazon tracking query params (ref, crid, sprefix, qid, dib, etc.)
 * while ALWAYS preserving the Associate tracking tag (defaulting to siteConfig.associateTag).
 */
export function cleanAmazonAffiliateUrl(rawUrl, fallbackTag = siteConfig.associateTag) {
  const trimmed = (rawUrl || '').trim();
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return trimmed;
  }
  if (!isAmazonHost(parsed.hostname)) return trimmed;

  const isShort = /^(amzn\.to|amzn\.in|a\.co)$/i.test(parsed.hostname);
  if (isShort) {
    return `${parsed.protocol}//${parsed.hostname}${parsed.pathname}`;
  }

  const tag = parsed.searchParams.get('tag') || fallbackTag;
  const asin = extractAsin(trimmed);
  if (asin) {
    const out = new URL(`${parsed.protocol}//${parsed.hostname}/dp/${asin}`);
    if (tag) out.searchParams.set('tag', tag);
    return out.toString();
  }

  const keep = new URL(`${parsed.protocol}//${parsed.hostname}${parsed.pathname}`);
  const searchQuery = parsed.searchParams.get('k');
  if (searchQuery) keep.searchParams.set('k', searchQuery);
  if (tag) keep.searchParams.set('tag', tag);
  return keep.toString();
}

/**
 * Builds an ULTRA-SHORT, zero-backend, zero-GitHub-Actions shareable Vega Finds URL.
 * Works immediately for ANY product on ANY device via hash routing (#/go?...) — never 404s!
 *
 * Examples:
 *   - ASIN link   -> https://aravinds2006.github.io/vega-finds/#/go?a=B08N5WRWNW&tag=vegafinds-21&t=Filter+Coffee+500g
 *   - amzn.to     -> https://aravinds2006.github.io/vega-finds/#/go?s=3AbCdEf&t=Daily+Soap
 *   - Other link  -> https://aravinds2006.github.io/vega-finds/#/go?u=https%3A%2F%2Fwww.amazon.in%2F...
 */
export function buildShortGoLink(rawUrl, originBase, customTitle = '') {
  const base = (originBase || siteConfig.siteUrl).replace(/\/$/, '');
  const trimmed = (rawUrl || '').trim();
  const params = new URLSearchParams();

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return `${base}/#/go?u=${encodeURIComponent(trimmed)}`;
  }

  const title = (customTitle || extractProductNameFromUrl(trimmed) || '').trim().slice(0, 80);
  const isShort = /^(amzn\.to|amzn\.in|a\.co)$/i.test(parsed.hostname);

  if (isShort) {
    const code = parsed.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
    const hostKey = parsed.hostname.toLowerCase();
    params.set('s', code);
    if (hostKey !== 'amzn.to') params.set('h', hostKey);
    if (title) params.set('t', title);
    return `${base}/#/go?${params.toString()}`;
  }

  const asin = extractAsin(trimmed);
  const tag = parsed.searchParams.get('tag') || siteConfig.associateTag;
  if (asin) {
    params.set('a', asin);
    if (parsed.hostname.toLowerCase() !== 'www.amazon.in') {
      params.set('h', parsed.hostname.toLowerCase());
    }
    if (tag && tag !== siteConfig.associateTag) {
      params.set('tag', tag);
    }
    if (title) params.set('t', title);
    return `${base}/#/go?${params.toString()}`;
  }

  const cleaned = cleanAmazonAffiliateUrl(trimmed, tag);
  params.set('u', cleaned);
  if (title) params.set('t', title);
  return `${base}/#/go?${params.toString()}`;
}

/**
 * Decodes a #/go?... link back into a full, compliant Vega Finds Product Showcase object
 * (NEVER blind-redirects — always shows original disclosure & product summary + CTA).
 */
export function decodeGoLink(searchString) {
  const params = new URLSearchParams(searchString || '');
  const asin = (params.get('a') || '').trim().toUpperCase();
  const shortCode = (params.get('s') || '').trim();
  const host = (params.get('h') || '').trim();
  const rawU = (params.get('u') || '').trim();
  const tag = (params.get('tag') || siteConfig.associateTag).trim();
  const customTitle = (params.get('t') || '').trim();

  let affiliateUrl = '';
  if (asin && /^[A-Z0-9]{10}$/.test(asin)) {
    const safeHost = host && isAmazonHost(host) ? host : 'www.amazon.in';
    affiliateUrl = `https://${safeHost}/dp/${asin}?tag=${encodeURIComponent(tag)}`;
  } else if (shortCode && /^[A-Za-z0-9_-]{3,32}$/.test(shortCode)) {
    const safeHost = host && isAmazonHost(host) ? host : 'amzn.to';
    affiliateUrl = `https://${safeHost}/${shortCode}`;
  } else if (rawU) {
    try {
      const check = new URL(rawU);
      if (isAmazonHost(check.hostname)) {
        affiliateUrl = cleanAmazonAffiliateUrl(rawU, tag);
      }
    } catch {
      return null;
    }
  }

  if (!affiliateUrl) return null;

  const title = customTitle || extractProductNameFromUrl(affiliateUrl) || (asin ? `Recommended Amazon.in Product (${asin})` : 'Recommended Amazon.in Product');
  const categoryRule = detectCategory(`${title} ${affiliateUrl}`);
  const packContext = detectPackContext(title);
  const valueTier = inferValueTier(packContext, title);
  const slug = slugify(title);

  return {
    slug,
    issueTag: `VERIFIED REFERRAL · ${categoryRule.label.toUpperCase()}`,
    category: categoryRule.key,
    categoryLabel: categoryRule.label,
    title,
    subtitle: `Recommended by ${siteConfig.brandName} for everyday Tamil Nadu homes. Review the summary below and tap through to view live price, offers, and reviews directly on Amazon.in.`,
    valueTier,
    packContext,
    image: categoryRule.imageFor(title.toLowerCase()),
    ogImage: categoryRule.ogFor(title.toLowerCase()),
    affiliateUrl,
    asin: asin || undefined,
    regionFocus: 'Tamil Nadu · India',
    editorialStory: `This product was personally shared through ${siteConfig.brandName}. We keep our recommendation pages clean and honest—no fake star ratings, no outdated static prices, and no hidden redirects.`,
    whyItMadeTheEdit: `Directly linked to the exact Amazon.in product page so you always see current pricing, seller ratings, and delivery availability for your pincode.`,
    highlights: [
      'Direct, uncloaked link to the official Amazon.in product page',
      'Always check live price, offers & customer ratings on Amazon.in',
      `Shared transparently via ${siteConfig.brandName} (${siteConfig.associateTag})`
    ],
    bestFor: 'Shoppers looking for a quick, trusted referral directly to the product page on Amazon.in.',
    skipIf: 'You prefer browsing unrelated alternatives outside this referral.',
    specNotes: {
      build: 'View complete specifications, net weight, and ingredients directly on the official Amazon.in product listing.',
      ritual: 'Check delivery date and subscribe-and-save offers for your Tamil Nadu pincode on Amazon.in.',
      verdict: 'Tap "Check Latest Price on Amazon.in" to open the exact referred product page.'
    },
    craftScores: [
      { label: 'Link Transparency', score: 100 },
      { label: 'Amazon Compliance', score: 100 },
      { label: 'Direct Checkout', score: 96 }
    ],
    isDraftPreview: true
  };
}

// Keep backward-compatible exports used by existing components
export function encodeDraftToShareUrl(product, originBase) {
  return buildShortGoLink(product.affiliateUrl, originBase, product.title);
}

export function decodeDraftFromParam(param) {
  if (!param) return null;
  try {
    const padded = param.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(param.length / 4) * 4, '=');
    const parsed = JSON.parse(decodeURIComponent(escape(atob(padded))));
    if (!parsed?.u) return null;
    return decodeGoLink(new URLSearchParams({ u: parsed.u, t: parsed.t || '' }).toString());
  } catch {
    return null;
  }
}

export function buildPermanentProductUrl(slug, originBase) {
  const base = (originBase || siteConfig.siteUrl).replace(/\/$/, '');
  return `${base}/p/${slug}/`;
}
