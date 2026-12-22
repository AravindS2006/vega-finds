import { siteConfig } from '../data/siteConfig.js';
import { extractAsin, slugify, validateAffiliateUrl } from './amazonCompliance.js';

const CATEGORY_RULES = [
  {
    key: 'brews',
    label: 'Coffee & Tea',
    keywords: ['coffee', 'filter', 'chicory', 'kapi', 'bru', 'nescafe', 'tea', 'chai', 'ctc', 'assam', 'darjeeling', 'green-tea', 'matcha', 'cardamom', 'elaichi'],
    imageFor: (text) => (text.includes('tea') || text.includes('chai') || text.includes('ctc') ? 'images/assam-tea.jpg' : 'images/filter-coffee.jpg'),
    ogFor: (text) => (text.includes('tea') || text.includes('chai') || text.includes('ctc') ? 'og/assam-tea.jpg' : 'og/filter-coffee.jpg')
  },
  {
    key: 'bath',
    label: 'Soaps & Bath',
    keywords: ['soap', 'bath', 'bar', 'sandal', 'sandalwood', 'vetiver', 'neem', 'turmeric', 'mysore', 'body-wash', 'shower', 'shampoo', 'conditioner', 'skin', 'lotion'],
    imageFor: () => 'images/herbal-soaps.jpg',
    ogFor: () => 'og/herbal-soaps.jpg'
  },
  {
    key: 'laundry',
    label: 'Detergents & Home',
    keywords: ['detergent', 'laundry', 'liquid', 'wash', 'surf', 'ariel', 'tide', 'fabric', 'softener', 'dishwash', 'vim', 'pril', 'cleaner', 'floor', 'harpic', 'lizol', 'comfort', 'front-load', 'top-load', 'utensil'],
    imageFor: (text) => (text.includes('dish') || text.includes('vim') || text.includes('pril') || text.includes('utensil') ? 'images/dishwash-home.jpg' : 'images/laundry-detergent.jpg'),
    ogFor: (text) => (text.includes('dish') || text.includes('vim') || text.includes('pril') || text.includes('utensil') ? 'og/dishwash-home.jpg' : 'og/laundry-detergent.jpg')
  },
  {
    key: 'oral',
    label: 'Oral Care',
    keywords: ['toothpaste', 'tooth', 'paste', 'dental', 'brush', 'toothbrush', 'clove', 'oral', 'mouthwash', 'colgate', 'pepsodent', 'sensodyne', 'meswak', 'dabur-red'],
    imageFor: () => 'images/oral-care.jpg',
    ogFor: () => 'og/oral-care.jpg'
  },
  {
    key: 'pantry',
    label: 'Kitchen Staples',
    keywords: ['oil', 'gingelly', 'sesame', 'nallennai', 'coconut', 'groundnut', 'ghee', 'rice', 'ponni', 'dal', 'dhal', 'masala', 'spice', 'turmeric', 'chilli', 'pepper', 'sugar', 'jaggery', 'atta', 'flour', 'salt', 'tamarind', 'podi', 'idli', 'dosa', 'rava', 'millets'],
    imageFor: (text) => {
      if (text.includes('coconut')) return 'images/coconut-oil.jpg';
      if (text.includes('rice') || text.includes('ponni') || text.includes('dal') || text.includes('atta') || text.includes('rava')) return 'images/ponni-rice.jpg';
      return 'images/gingelly-oil.jpg';
    },
    ogFor: (text) => {
      if (text.includes('coconut')) return 'og/coconut-oil.jpg';
      if (text.includes('rice') || text.includes('ponni') || text.includes('dal') || text.includes('atta') || text.includes('rava')) return 'og/ponni-rice.jpg';
      return 'og/gingelly-oil.jpg';
    }
  }
];

const PACK_REGEX = /(\d+(?:\.\d+)?\s*(?:kg|g|gm|grams|ml|l|litre|liter|ltr|pcs|pieces|bars|tabs|packs?)|pack\s*of\s*\d+|set\s*of\s*\d+|twin\s*pack|combo\s*pack|family\s*pack|value\s*pack)/i;

const ACRONYMS = new Set(['ctc', 'ml', 'kg', 'g', 'l', 'led', 'usb', 'tv', 'ac', 'hp', 'spf', 'uv', 'ph', 'hd']);

function smartCapitalize(words) {
  return words
    .map((w, idx) => {
      const lower = w.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      if (/^\d+(g|gm|kg|ml|l)$/i.test(w)) return w.toLowerCase();
      if (idx > 0 && ['of', 'with', 'for', 'and', 'in', 'to', 'by'].includes(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ')
    .trim();
}

/**
 * Extracts a clean human-readable product title from an Amazon product URL slug.
 * Example: https://www.amazon.in/Cothas-Speciality-Filter-Coffee-500g/dp/B0EXAMPLE1?tag=abc-21
 * -> "Cothas Speciality Filter Coffee 500g"
 */
export function extractProductNameFromUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    // Check search query fallback (?k=...)
    const q = parsed.searchParams.get('k');
    if (q) {
      return smartCapitalize(q.replace(/[+_-]+/g, ' ').split(/\s+/).filter(Boolean).slice(0, 9));
    }

    const segments = parsed.pathname.split('/').filter(Boolean);
    const dpIndex = segments.findIndex((s) => s.toLowerCase() === 'dp' || s.toLowerCase() === 'gp');
    const candidate = dpIndex > 0 ? segments[dpIndex - 1] : '';

    if (!candidate || candidate.length < 3 || /^B0[A-Z0-9]{8}$/i.test(candidate)) {
      return '';
    }

    const cleanedWords = decodeURIComponent(candidate)
      .replace(/[-_]+/g, ' ')
      .replace(/[^\w\s&.]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 0 && !/^(ref|pd|rd|sr)$/i.test(w))
      .slice(0, 10);

    return smartCapitalize(cleanedWords);
  } catch {
    return '';
  }
}

export function detectCategory(text) {
  const lower = (text || '').toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule;
    }
  }
  return {
    key: 'pantry',
    label: 'Daily Essentials',
    imageFor: () => 'images/hero-pantry.jpg',
    ogFor: () => 'og/hero-pantry.jpg'
  };
}

export function detectPackContext(text) {
  const match = (text || '').match(PACK_REGEX);
  if (!match) return 'Monthly Household Staple';
  const raw = match[0].replace(/\s+/g, ' ').trim();
  return `${raw.charAt(0).toUpperCase() + raw.slice(1)} · Restock Edit`;
}

export function inferValueTier(packText, titleText) {
  const combo = `${packText} ${titleText}`.toLowerCase();
  if (/(\b[2-9]\s*kg|\b[2-5]\s*l\b|bulk|value|refill|combo|family|pack of [3-9]|set of [3-9])/i.test(combo)) {
    return 'Family Value Pick';
  }
  if (/(twin|pack of 2|set of 2|1\s*kg|1\s*l\b)/i.test(combo)) {
    return 'Smart Bulk Pick';
  }
  return 'Monthly Staple Pick';
}

function buildEditorialCopy(title, categoryRule, packContext) {
  const lower = title.toLowerCase();
  const isTea = lower.includes('tea') || lower.includes('chai');

  switch (categoryRule.key) {
    case 'brews':
      return {
        subtitle: isTea
          ? `Brisk, comforting everyday brew selected for rich Tamil Nadu morning and 4:30 PM milk tea sessions.`
          : `Smooth, aromatic daily coffee blend chosen for thick, froth-ready South Indian morning cups.`,
        editorialStory: `A great cup sets the tone for the entire household. We added ${title} to the Vega Finds edit because it balances reliable aroma, consistent cup strength, and effortless daily prep—ideal for families who want departmental-store convenience without compromising on morning taste.`,
        whyItMadeTheEdit: `Dependable flavor profile suited to Indian milk-based preparation, sealed cleanly for humid kitchens, and practical enough to stay on your permanent monthly restock list.`,
        highlights: [
          `Rich, dependable aroma crafted for everyday ${isTea ? 'milk tea & cardamom chai' : 'filter & morning coffee'}`,
          `Practical format (${packContext}) suited for busy family kitchens`,
          `Clean moisture-guarded packing designed for coastal Tamil Nadu weather`
        ],
        bestFor: `Homes seeking a reliable, flavorful daily ${isTea ? 'tea' : 'coffee'} staple they can reorder effortlessly.`,
        skipIf: `You exclusively drink single-origin black pour-overs or unblended floral infusions.`,
        specNotes: {
          build: `Check exact net weight, roast/blend details, and latest batch freshness directly on Amazon.in.`,
          ritual: isTea
            ? `Simmer briskly for 2 minutes with fresh milk and crushed green cardamom for classic evening warmth.`
            : `Brew fresh decoction or adjust strength to taste with warm milk for a comforting morning glass.`,
          verdict: `${title} earns its place as a fuss-free monthly beverage pick for Tamil Nadu kitchens.`
        },
        craftScores: [
          { label: 'Aroma & Strength', score: 92 },
          { label: 'Daily Value', score: 90 },
          { label: 'Household Fit', score: 91 }
        ]
      };
    case 'bath':
      return {
        subtitle: `Gentle everyday bath essential curated for humid South Indian climates and hard-water rinsing.`,
        editorialStory: `Everyday bath care deserves better than harsh, drying supermarket bars. ${title} joins our curation for delivering a calm, refreshing rinse suited to warm Tamil Nadu weather while holding up cleanly across repeated family use.`,
        whyItMadeTheEdit: `Balanced cleansing without heavy film residue, understated scent profile, and smart monthly pack convenience.`,
        highlights: [
          `Clean-rinsing everyday formula suited for tropical humidity`,
          `Thoughtful pack sizing (${packContext}) reduces mid-month store trips`,
          `Easy daily transition for multi-member households`
        ],
        bestFor: `Families refreshing their monthly bath shelf with a dependable, skin-considerate everyday pick.`,
        skipIf: `You have dermatologist-prescribed medicated cleansers for specific skin conditions.`,
        specNotes: {
          build: `Confirm exact bar count, ingredient list, and latest availability directly on Amazon.in.`,
          ritual: `Keep on a well-draining soap tray between showers to maintain firmness and stretch pack life.`,
          verdict: `A calm, practical upgrade to the routine monthly bath care basket.`
        },
        craftScores: [
          { label: 'Skin Comfort', score: 91 },
          { label: 'Humidity Durability', score: 89 },
          { label: 'Family Value', score: 90 }
        ]
      };
    case 'laundry':
      return {
        subtitle: `Hard-working daily laundry & home care staple built to lift tropical sweat stains while protecting fabrics.`,
        editorialStory: `Cotton shirts, school uniforms, and everyday linens need thorough cleaning without leaving chalky marks behind. ${title} makes our monthly maligai list for delivering consistent wash performance that fits neatly into busy family laundry routines.`,
        whyItMadeTheEdit: `Clean-dissolving everyday efficiency, gentle fabric handling, and zero monsoon clumping when stored properly.`,
        highlights: [
          `Designed for clean everyday washing across cottons and daily wear`,
          `Efficient dosing format (${packContext}) helps streamline monthly restocks`,
          `Leaves clothes fresh without overpowering artificial perfume`
        ],
        bestFor: `Households running frequent weekly wash loads and wanting dependable, clutter-free laundry care.`,
        skipIf: `You exclusively use specialty dry-cleaning for delicate couture garments.`,
        specNotes: {
          build: `Verify exact volume, front-load / top-load compatibility, and pack offers on Amazon.in.`,
          ritual: `Measure per recommended load size and pre-treat stubborn collars briefly before the cycle.`,
          verdict: `A smart, time-saving staple that keeps washing machines and everyday cottons in top shape.`
        },
        craftScores: [
          { label: 'Cleaning Power', score: 92 },
          { label: 'Fabric Care', score: 90 },
          { label: 'Bulk Value', score: 93 }
        ]
      };
    case 'oral':
      return {
        subtitle: `Dependable twice-daily oral care staple balanced for clean freshness and multi-generation homes.`,
        editorialStory: `Oral care is touched twice every single day, yet rarely gets thoughtful comparison. ${title} earns its Vega Finds listing for offering reliable everyday freshness and clean, approachable comfort suitable for the entire household.`,
        whyItMadeTheEdit: `Steady daily comfort, convenient family sizing, and an easy add-on to any monthly Amazon.in pantry order.`,
        highlights: [
          `Balanced everyday freshness for morning and night brushing`,
          `Convenient household sizing (${packContext}) cuts down quick errands`,
          `Dependable addition to your recurring monthly care list`
        ],
        bestFor: `Families wanting crisp daily oral care without overly harsh sting.`,
        skipIf: `Your dentist specifically recommends a prescription clinical toothpaste.`,
        specNotes: {
          build: `Check exact tube weight, variant details, and ingredient highlights directly on Amazon.in.`,
          ritual: `Pair a pea-sized amount with a soft-bristled brush for two unhurried minutes twice daily.`,
          verdict: `Clean, dependable, and effortless to keep stocked month after month.`
        },
        craftScores: [
          { label: 'Daily Comfort', score: 90 },
          { label: 'Freshness', score: 91 },
          { label: 'Family Value', score: 92 }
        ]
      };
    default:
      return {
        subtitle: `Thoughtfully selected everyday essential built for authentic Tamil Nadu kitchens and monthly maligai orders.`,
        editorialStory: `The best household purchases are the quiet ones you trust every day without second-guessing. ${title} earned a spot on Vega Finds for its practical fit, consistent kitchen utility, and effortless convenience when ordered alongside your regular Amazon.in monthly staples.`,
        whyItMadeTheEdit: `High everyday utility, clean storage format, and dependable household repeatability.`,
        highlights: [
          `Practical everyday fit for Tamil Nadu home kitchens and routines`,
          `Convenient pack sizing (${packContext}) for tidy shelf storage`,
          `Directly linked to Amazon.in for live price and stock accuracy`
        ],
        bestFor: `Home cooks and families streamlining their monthly departmental store checklist.`,
        skipIf: `You already keep a specialized artisan alternative stocked regularly.`,
        specNotes: {
          build: `Confirm exact net weight, ingredients, and packaging type directly on the Amazon.in listing.`,
          ritual: `Store tightly sealed in a cool, dry cupboard away from direct stove heat.`,
          verdict: `A reliable, well-rounded pick worthy of your recurring household basket.`
        },
        craftScores: [
          { label: 'Daily Utility', score: 91 },
          { label: 'Kitchen Fit', score: 92 },
          { label: 'Restock Value', score: 89 }
        ]
      };
  }
}

/**
 * Generates a complete, publication-ready Vega Finds editorial product object
 * from a single pasted Amazon affiliate URL — zero manual writing required.
 *
 * Optionally calls your configured official Amazon PA-API 5.0 Worker endpoint
 * (siteConfig.paApiEndpoint) when live to pull official product images, live prices,
 * and approved rating links compliantly.
 */
export async function autoGenerateProductFromLink(rawUrl) {
  const validation = validateAffiliateUrl(rawUrl);
  const asin = extractAsin(rawUrl) || null;
  const extractedTitle = extractProductNameFromUrl(rawUrl);
  const title = extractedTitle || (asin ? `Curated Amazon Find (${asin})` : 'Curated Daily Essential');
  const categoryRule = detectCategory(`${rawUrl} ${title}`);
  const packContext = detectPackContext(title);
  const valueTier = inferValueTier(packContext, title);
  const slug = slugify(extractedTitle || (asin ? `amazon-find-${asin}` : 'curated-essential'));
  const copy = buildEditorialCopy(title, categoryRule, packContext);

  let officialData = null;
  if (siteConfig.paApiEndpoint && asin) {
    try {
      const resp = await fetch(
        `${siteConfig.paApiEndpoint.replace(/\/$/, '')}/item?asin=${encodeURIComponent(asin)}&tag=${encodeURIComponent(siteConfig.associateTag)}`
      );
      if (resp.ok) {
        officialData = await resp.json();
      }
    } catch {
      // Gracefully fall back to smart zero-key editorial generation
    }
  }

  const finalTitle = officialData?.title || title;
  const finalImage = officialData?.imageUrl || categoryRule.imageFor(finalTitle.toLowerCase());
  const finalOgImage = officialData?.imageUrl || categoryRule.ogFor(finalTitle.toLowerCase());

  return {
    validation,
    sourceMode: officialData ? 'pa-api-live' : 'smart-auto-url',
    product: {
      slug,
      issueTag: `AUTO EDIT · ${categoryRule.label.toUpperCase()}`,
      category: categoryRule.key,
      categoryLabel: categoryRule.label,
      title: finalTitle,
      subtitle: officialData?.subtitle || copy.subtitle,
      valueTier,
      packContext,
      image: finalImage,
      ogImage: finalOgImage,
      affiliateUrl: validation.normalizedUrl || rawUrl.trim(),
      asin: asin || undefined,
      // Populated strictly by official Amazon PA-API 5.0 when connected (never scraped!)
      livePriceDisplay: officialData?.priceDisplay || null,
      priceUpdatedAt: officialData?.priceUpdatedAt || null,
      officialRatingUrl: officialData?.customerReviewsUrl || null,
      regionFocus: 'Tamil Nadu, India',
      editorialStory: copy.editorialStory,
      whyItMadeTheEdit: copy.whyItMadeTheEdit,
      highlights: officialData?.features?.length ? officialData.features.slice(0, 3) : copy.highlights,
      bestFor: copy.bestFor,
      skipIf: copy.skipIf,
      specNotes: copy.specNotes,
      craftScores: copy.craftScores,
      featured: false
    }
  };
}
