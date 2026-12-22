import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validateAffiliateUrl, extractAsin, buildWhatsAppCaption } from '../src/utils/amazonCompliance.js';

// 1. Validate affiliate URL checks
const good = validateAffiliateUrl('https://www.amazon.in/dp/B0EXAMPLE1?tag=vegafinds-21');
assert.equal(good.valid, true);
assert.equal(good.status, 'verified');
assert.equal(good.asin, 'B0EXAMPLE1');
assert.equal(good.tag, 'vegafinds-21');

const missingTag = validateAffiliateUrl('https://www.amazon.in/dp/B0EXAMPLE1');
assert.equal(missingTag.valid, true);
assert.equal(missingTag.status, 'warning');

const shortlink = validateAffiliateUrl('https://amzn.to/3AbCdEf');
assert.equal(shortlink.valid, true);
assert.equal(shortlink.isShortlink, true);

const nonAmazon = validateAffiliateUrl('https://example.com/product?tag=vegafinds-21');
assert.equal(nonAmazon.valid, false);
assert.equal(nonAmazon.status, 'non-amazon');

const asinCheck = extractAsin('https://www.amazon.in/Some-Product-Name/dp/B08N5WRWNW/ref=sr_1_1');
assert.equal(asinCheck, 'B08N5WRWNW');

// 2. Verify WhatsApp caption contains mandatory disclosure
const caption = buildWhatsAppCaption(
  { title: 'Filter Coffee', subtitle: '80:20 Roast', highlights: ['Fresh seal'] },
  'https://aravinds2006.github.io/vega-finds/p/filter-coffee/'
);
assert.ok(caption.includes('As an Amazon Associate I earn from qualifying purchases.'));
assert.ok(caption.includes('vega-finds/p/filter-coffee/'));

// 3. Verify pre-rendered OG HTML files exist and contain unique OG tags & disclosure
const products = JSON.parse(fs.readFileSync(path.resolve('src/data/products.json'), 'utf8'));
for (const p of products) {
  const htmlPath = path.resolve('dist/p', p.slug, 'index.html');
  assert.ok(fs.existsSync(htmlPath), `Missing pre-rendered page: ${htmlPath}`);
  const html = fs.readFileSync(htmlPath, 'utf8');
  const expectedTitle = p.title.replace(/&/g, '&amp;');
  assert.ok(html.includes(`<meta property="og:title" content="${expectedTitle} — Vega Finds"`), `Missing og:title for ${p.slug}`);
  assert.ok(html.includes('As an Amazon Associate I earn from qualifying purchases.'), `Missing disclosure in ${p.slug}`);
  assert.ok(html.includes(`og/${path.basename(p.ogImage)}`), `Missing og:image for ${p.slug}`);
}

assert.ok(fs.existsSync(path.resolve('dist/404.html')), 'Missing dist/404.html');
assert.ok(fs.existsSync(path.resolve('dist/manifest.webmanifest')), 'Missing PWA manifest');
assert.ok(fs.existsSync(path.resolve('dist/sw.js')), 'Missing PWA service worker');

// 4. Verify zero-manual-typing auto-writer engine
const { autoGenerateProductFromLink } = await import('../src/utils/autoProductWriter.js');
const auto = await autoGenerateProductFromLink('https://www.amazon.in/Cothas-Speciality-Blend-Filter-Coffee-500g/dp/B0EXAMPLE1?tag=vegafinds-21');
assert.equal(auto.validation.status, 'verified');
assert.equal(auto.product.category, 'brews');
assert.equal(auto.product.asin, 'B0EXAMPLE1');
assert.ok(auto.product.title.includes('Cothas'), `Expected auto-parsed title, got: ${auto.product.title}`);
assert.ok(auto.product.editorialStory.length > 60, 'Expected auto-written editorial story');
assert.equal(auto.product.highlights.length, 3, 'Expected 3 auto-written highlights');

// 5. Verify zero-compute short #/go link codec roundtrip
const { buildShortGoLink, decodeGoLink, cleanAmazonAffiliateUrl } = await import('../src/utils/shareLinkCodec.js');
const messyUrl = 'https://www.amazon.in/Cothas-Filter-Coffee-500g/dp/B08N5WRWNW/ref=sr_1_5?crid=ABC&dib=XYZ&tag=vegafinds-21';
const cleaned = cleanAmazonAffiliateUrl(messyUrl);
assert.equal(cleaned, 'https://www.amazon.in/dp/B08N5WRWNW?tag=vegafinds-21');

const shortAsinLink = buildShortGoLink(messyUrl, 'https://aravinds2006.github.io/vega-finds');
assert.ok(shortAsinLink.includes('/#/go?a=B08N5WRWNW'), `Expected compact ASIN link, got: ${shortAsinLink}`);
const decodedAsin = decodeGoLink(shortAsinLink.split('?')[1]);
assert.equal(decodedAsin.affiliateUrl, 'https://www.amazon.in/dp/B08N5WRWNW?tag=vegafinds-21');
assert.ok(decodedAsin.title.includes('Cothas'), `Expected title extracted, got: ${decodedAsin.title}`);

const shortAmzn = buildShortGoLink('https://amzn.to/3AbCdEf', 'https://aravinds2006.github.io/vega-finds', 'Morning Tea');
assert.ok(shortAmzn.includes('/#/go?s=3AbCdEf'), `Expected compact amzn.to link, got: ${shortAmzn}`);
const decodedAmzn = decodeGoLink(shortAmzn.split('?')[1]);
assert.equal(decodedAmzn.affiliateUrl, 'https://amzn.to/3AbCdEf');
assert.equal(decodedAmzn.title, 'Morning Tea');

console.log(`ALL COMPLIANCE, OG, PWA, AUTO-WRITER & SHORT-LINK CHECKS PASSED (${products.length} products verified).`);
