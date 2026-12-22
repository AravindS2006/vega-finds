import { siteConfig } from '../data/siteConfig.js';
import { slugify } from './amazonCompliance.js';

function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64url) {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(b64url.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Mode A: Zero-deploy instant shareable website link.
 * Encodes a compact product editorial payload into the query string so any visitor
 * opening the link sees the full Vega Finds editorial showcase page immediately.
 */
export function encodeDraftToShareUrl(product, originBase) {
  const compact = {
    t: product.title,
    s: product.subtitle,
    c: product.category || 'pantry',
    cl: product.categoryLabel || 'Kitchen Staples',
    v: product.valueTier || 'Editor Pick',
    p: product.packContext || 'Everyday Staple',
    i: product.image || 'images/hero-pantry.jpg',
    u: product.affiliateUrl,
    e: product.editorialStory,
    w: product.whyItMadeTheEdit,
    h: (product.highlights || []).slice(0, 3),
    b: product.bestFor,
    k: product.skipIf
  };
  const payload = utf8ToBase64Url(JSON.stringify(compact));
  const base = (originBase || siteConfig.siteUrl).replace(/\/$/, '');
  return `${base}/preview?d=${payload}`;
}

export function decodeDraftFromParam(param) {
  if (!param) return null;
  try {
    const parsed = JSON.parse(base64UrlToUtf8(param));
    if (!parsed || !parsed.t || !parsed.u) return null;
    return {
      slug: slugify(parsed.t),
      issueTag: 'LIVE SHARE EDIT',
      category: parsed.c || 'pantry',
      categoryLabel: parsed.cl || 'Curated Find',
      title: parsed.t,
      subtitle: parsed.s || 'Curated independently by Vega Finds.',
      valueTier: parsed.v || 'Editor Pick',
      packContext: parsed.p || 'Everyday Essential',
      image: parsed.i || 'images/hero-pantry.jpg',
      ogImage: 'og/hero-pantry.jpg',
      affiliateUrl: parsed.u,
      regionFocus: 'Tamil Nadu, India',
      editorialStory: parsed.e || parsed.s || 'Selected for our editorial showcase after reviewing everyday utility and household fit.',
      whyItMadeTheEdit: parsed.w || 'Strong daily utility, dependable build, and thoughtful fit for modern Indian households.',
      highlights: Array.isArray(parsed.h) && parsed.h.length ? parsed.h : ['Curated by Vega Finds editorial desk', 'Direct tagged Amazon.in link', 'Transparent affiliate disclosure'],
      bestFor: parsed.b || 'Households looking for reliable everyday quality.',
      skipIf: parsed.k || 'You already own a specialized alternative that fits your routine.',
      specNotes: {
        build: 'See current packaging, pack size, and seller details directly on Amazon.in.',
        ritual: 'Designed to slot smoothly into your monthly household restock list.',
        verdict: 'Recommended as a compliant editorial find via Vega Finds.'
      },
      craftScores: [
        { label: 'Daily Utility', score: 91 },
        { label: 'Household Fit', score: 90 },
        { label: 'Value Feel', score: 88 }
      ],
      isDraftPreview: true
    };
  } catch {
    return null;
  }
}

/**
 * Mode B: Permanent GitHub Pages static URL with full Open Graph preview card.
 */
export function buildPermanentProductUrl(slug, originBase) {
  const base = (originBase || siteConfig.siteUrl).replace(/\/$/, '');
  return `${base}/p/${slug}/`;
}
