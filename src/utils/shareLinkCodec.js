import { siteConfig } from '../data/siteConfig.js';
import {
  extractAsin,
  extractFirstUrl,
  isAmazonHost,
  isAmazonShortHost,
  slugify
} from './amazonCompliance.js';
import {
  detectCategory,
  detectPackContext,
  extractProductNameFromUrl,
  inferValueTier
} from './autoProductWriter.js';

/**
 * Strips bloated Amazon tracking params (ref, crid, sprefix, dib, etc.)
 * while ALWAYS preserving the Associate tracking tag (defaulting to siteConfig.associateTag).
 */
export function cleanAmazonAffiliateUrl(rawInput, fallbackTag = siteConfig.associateTag) {
  const extracted = extractFirstUrl(rawInput);
  let parsed;
  try {
    parsed = new URL(extracted);
  } catch {
    return extracted;
  }
  if (!isAmazonHost(parsed.hostname)) return extracted;

  if (isAmazonShortHost(parsed.hostname)) {
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return `https://${parsed.hostname.toLowerCase()}${cleanPath}`;
  }

  const rawTag = parsed.searchParams.get('tag') || '';
  const tag = rawTag && rawTag !== 'yourtag-21' ? rawTag : fallbackTag;
  const asin = extractAsin(extracted);
  if (asin) {
    const host = parsed.hostname.toLowerCase().replace(/^m\./, 'www.');
    const out = new URL(`https://${host}/dp/${asin}`);
    if (tag) out.searchParams.set('tag', tag);
    return out.toString();
  }

  const keep = new URL(`https://${parsed.hostname.toLowerCase()}${parsed.pathname}`);
  const searchQuery = parsed.searchParams.get('k');
  if (searchQuery) keep.searchParams.set('k', searchQuery);
  if (tag) keep.searchParams.set('tag', tag);
  return keep.toString();
}

/**
 * Builds an ultra-short, instant, zero-backend, zero-GitHub-Actions Vega Finds link.
 * Works immediately via hash routing (#/go?...) on GitHub Pages — never 404s.
 *
 * Supported formats:
 *   - ASIN link   -> https://aravinds2006.github.io/vega-finds/#/go?a=B08N5WRWNW&t=Filter+Coffee
 *   - amzn.to     -> https://aravinds2006.github.io/vega-finds/#/go?s=3AbCdEf&t=Daily+Soap
 *   - amzn.in/d/  -> https://aravinds2006.github.io/vega-finds/#/go?s=d%2F3AbCdEf&h=amzn.in&t=Daily+Soap
 *   - Other link  -> https://aravinds2006.github.io/vega-finds/#/go?u=https%3A%2F%2Fwww.amazon.in%2F...
 */
export function buildShortGoLink(rawInput, originBase, customTitle = '') {
  const base = (originBase || siteConfig.siteUrl).replace(/\/$/, '');
  const extracted = extractFirstUrl(rawInput);
  const params = new URLSearchParams();

  let parsed;
  try {
    parsed = new URL(extracted);
  } catch {
    return '';
  }

  if (!isAmazonHost(parsed.hostname)) return '';

  const title = (customTitle || extractProductNameFromUrl(extracted) || '').trim().slice(0, 80);

  if (isAmazonShortHost(parsed.hostname)) {
    const code = parsed.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
    const hostKey = parsed.hostname.toLowerCase();
    params.set('s', code);
    if (hostKey !== 'amzn.to') params.set('h', hostKey);
    if (title) params.set('t', title);
    return `${base}/#/go?${params.toString()}`;
  }

  const asin = extractAsin(extracted);
  const rawTag = parsed.searchParams.get('tag') || '';
  const tag = rawTag && rawTag !== 'yourtag-21' ? rawTag : siteConfig.associateTag;
  const hostKey = parsed.hostname.toLowerCase().replace(/^m\./, 'www.');

  if (asin) {
    params.set('a', asin);
    if (hostKey !== 'www.amazon.in') {
      params.set('h', hostKey);
    }
    if (tag && tag !== siteConfig.associateTag) {
      params.set('tag', tag);
    }
    if (title) params.set('t', title);
    return `${base}/#/go?${params.toString()}`;
  }

  const cleaned = cleanAmazonAffiliateUrl(extracted, tag);
  params.set('u', cleaned);
  if (title) params.set('t', title);
  return `${base}/#/go?${params.toString()}`;
}

/**
 * Decodes a #/go?... link into a clean, Amazon-compliant referral page object.
 * Supports amzn.in/d/... paths (including slashes!) safely.
 */
export function decodeGoLink(searchString) {
  const cleanSearch = (searchString || '').replace(/^\?/, '');
  if (!cleanSearch) return null;

  const params = new URLSearchParams(cleanSearch);
  const asin = (params.get('a') || '').trim().toUpperCase();
  const shortCode = (params.get('s') || '').trim().replace(/^\/+/, '').replace(/\/+$/, '');
  const host = (params.get('h') || '').trim().toLowerCase();
  const rawU = (params.get('u') || '').trim();
  const rawTag = (params.get('tag') || '').trim();
  const tag = rawTag && rawTag !== 'yourtag-21' ? rawTag : siteConfig.associateTag;
  const customTitle = (params.get('t') || '').trim();

  let affiliateUrl = '';
  let isShortlink = false;

  if (asin && /^[A-Z0-9]{10}$/.test(asin)) {
    const safeHost = host && isAmazonHost(host) ? host : 'www.amazon.in';
    affiliateUrl = `https://${safeHost}/dp/${asin}?tag=${encodeURIComponent(tag)}`;
  } else if (
    shortCode &&
    !shortCode.includes('..') &&
    /^[A-Za-z0-9/_-]{2,64}$/.test(shortCode)
  ) {
    const safeHost = host && isAmazonShortHost(host) ? host : 'amzn.to';
    affiliateUrl = `https://${safeHost}/${shortCode}`;
    isShortlink = true;
  } else if (rawU) {
    try {
      const check = new URL(extractFirstUrl(rawU));
      if (isAmazonHost(check.hostname)) {
        affiliateUrl = cleanAmazonAffiliateUrl(check.toString(), tag);
        isShortlink = isAmazonShortHost(check.hostname);
      }
    } catch {
      return null;
    }
  }

  if (!affiliateUrl) return null;

  const title =
    customTitle ||
    extractProductNameFromUrl(affiliateUrl) ||
    (asin ? `Amazon.in Product (${asin})` : 'Recommended Amazon.in Product');
  const categoryRule = detectCategory(`${title} ${affiliateUrl}`);
  const packContext = detectPackContext(title);
  const valueTier = inferValueTier(packContext, title);
  const slug = slugify(title);

  return {
    slug,
    issueTag: `SHARED VIA ${siteConfig.brandName.toUpperCase()}`,
    category: categoryRule.key,
    categoryLabel: categoryRule.label,
    title,
    subtitle: `Tap below to view the exact product page, live price, discounts, and customer reviews directly on Amazon.in.`,
    valueTier,
    packContext,
    image: categoryRule.imageFor(title.toLowerCase()),
    ogImage: categoryRule.ogFor(title.toLowerCase()),
    affiliateUrl,
    asin: asin || undefined,
    isShortlink,
    regionFocus: 'Direct Amazon.in Referral',
    isReferralPage: true,
    isDraftPreview: true
  };
}

export function encodeDraftToShareUrl(product, originBase) {
  return buildShortGoLink(product.affiliateUrl, originBase, product.title);
}

export function decodeDraftFromParam(param) {
  if (!param) return null;
  try {
    const padded = param
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(param.length / 4) * 4, '=');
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
