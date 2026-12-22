import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  validateAffiliateUrl,
  extractAsin,
  extractFirstUrl,
  buildWhatsAppCaption
} from '../src/utils/amazonCompliance.js';

// 1. Validate affiliate URL checks
const good = validateAffiliateUrl('https://www.amazon.in/dp/B0EXAMPLE1?tag=vegafinds-21');
assert.equal(good.valid, true);
assert.equal(good.status, 'verified');
assert.equal(good.asin, 'B0EXAMPLE1');
assert.equal(good.tag, 'vegafinds-21');

const missingTag = validateAffiliateUrl('https://www.amazon.in/dp/B0EXAMPLE1');
assert.equal(missingTag.valid, true);
assert.equal(missingTag.tag, 'vegafinds-21', 'Should auto-attach vegafinds-21 tag');

const shortlink = validateAffiliateUrl('https://amzn.to/3AbCdEf');
assert.equal(shortlink.valid, true);
assert.equal(shortlink.isShortlink, true);
assert.equal(shortlink.status, 'verified');

const appShare = validateAffiliateUrl('Limited-time deal: Tata Tea Gold 500g https://amzn.in/d/7xYz123');
assert.equal(appShare.valid, true);
assert.equal(appShare.isAppShareShortlink, true);
assert.equal(appShare.normalizedUrl, 'https://amzn.in/d/7xYz123');

const bareUrl = extractFirstUrl('www.amazon.in/dp/B08N5WRWNW');
assert.equal(bareUrl, 'https://www.amazon.in/dp/B08N5WRWNW');

const mobileAsin = extractAsin('https://www.amazon.in/gp/aw/d/B08N5WRWNW/ref=ox_sc_act_image_1');
assert.equal(mobileAsin, 'B08N5WRWNW');

const nonAmazon = validateAffiliateUrl('https://example.com/product?tag=vegafinds-21');
assert.equal(nonAmazon.valid, false);
assert.equal(nonAmazon.status, 'non-amazon');

const asinCheck = extractAsin('https://www.amazon.in/Some-Product-Name/dp/B08N5WRWNW/ref=sr_1_1');
assert.equal(asinCheck, 'B08N5WRWNW');

// 2. Verify WhatsApp caption contains mandatory disclosure
const caption = buildWhatsAppCaption(
  { title: 'Filter Coffee' },
  'https://aravinds2006.github.io/vega-finds/#/go?a=B08N5WRWNW'
);
assert.ok(caption.includes('As an Amazon Associate I earn from qualifying purchases.'));
assert.ok(caption.includes('#/go?a=B08N5WRWNW'));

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
assert.ok(fs.existsSync(path.resolve('dist/sw.js')), 'Missing self-destroying SW');

// 4. Verify zero-manual-typing auto-writer engine
const { autoGenerateProductFromLink } = await import('../src/utils/autoProductWriter.js');
const auto = await autoGenerateProductFromLink('https://www.amazon.in/Cothas-Speciality-Blend-Filter-Coffee-500g/dp/B0EXAMPLE1?tag=vegafinds-21');
assert.equal(auto.validation.status, 'verified');
assert.equal(auto.product.category, 'brews');
assert.equal(auto.product.asin, 'B0EXAMPLE1');
assert.ok(auto.product.title.includes('Cothas'), `Expected auto-parsed title, got: ${auto.product.title}`);

// 5. Verify zero-compute short #/go link codec roundtrip for EVERY format
const { buildShortGoLink, decodeGoLink, cleanAmazonAffiliateUrl } = await import('../src/utils/shareLinkCodec.js');
const messyUrl = 'https://www.amazon.in/Cothas-Filter-Coffee-500g/dp/B08N5WRWNW/ref=sr_1_5?crid=ABC&dib=XYZ&tag=vegafinds-21';
assert.equal(cleanAmazonAffiliateUrl(messyUrl), 'https://www.amazon.in/dp/B08N5WRWNW?tag=vegafinds-21');

// Untagged amazon.in URL auto-attaches vegafinds-21
assert.equal(
  cleanAmazonAffiliateUrl('https://www.amazon.in/dp/B08N5WRWNW'),
  'https://www.amazon.in/dp/B08N5WRWNW?tag=vegafinds-21'
);

// ASIN link roundtrip
const shortAsinLink = buildShortGoLink(messyUrl, 'https://aravinds2006.github.io/vega-finds');
assert.ok(shortAsinLink.includes('/#/go?a=B08N5WRWNW'), `Expected compact ASIN link, got: ${shortAsinLink}`);
const decodedAsin = decodeGoLink(shortAsinLink.split('?')[1]);
assert.ok(decodedAsin, 'decodedAsin should not be null');
assert.equal(decodedAsin.isReferralPage, true);
assert.equal(decodedAsin.affiliateUrl, 'https://www.amazon.in/dp/B08N5WRWNW?tag=vegafinds-21');
assert.ok(decodedAsin.title.includes('Cothas'));

// amzn.to shortlink roundtrip
const shortAmzn = buildShortGoLink('https://amzn.to/3AbCdEf', 'https://aravinds2006.github.io/vega-finds', 'Morning Tea');
assert.ok(shortAmzn.includes('/#/go?s=3AbCdEf'));
const decodedAmzn = decodeGoLink(shortAmzn.split('?')[1]);
assert.ok(decodedAmzn, 'decodedAmzn should not be null');
assert.equal(decodedAmzn.affiliateUrl, 'https://amzn.to/3AbCdEf');
assert.equal(decodedAmzn.title, 'Morning Tea');

// amzn.in/d/ mobile share link roundtrip (previously returned null -> "Edit not found"!)
const shortAmznIn = buildShortGoLink('Limited deal: Tata Tea https://amzn.in/d/7xYz123', 'https://aravinds2006.github.io/vega-finds', 'Tata Tea Gold');
assert.ok(shortAmznIn.includes('h=amzn.in'), `Expected h=amzn.in in ${shortAmznIn}`);
const decodedAmznIn = decodeGoLink(shortAmznIn.split('?')[1]);
assert.ok(decodedAmznIn, 'decodedAmznIn MUST NOT be null!');
assert.equal(decodedAmznIn.affiliateUrl, 'https://amzn.in/d/7xYz123');
assert.equal(decodedAmznIn.title, 'Tata Tea Gold');

// Path traversal blocked
assert.equal(decodeGoLink('s=d/../../evil&h=amzn.in'), null);

// Ensure zero references to github_pat or GitHub token in src/
const studioSrc = fs.readFileSync(path.resolve('src/pages/LinkStudioPage.jsx'), 'utf8');
assert.ok(!/github_pat|Personal Access Token/i.test(studioSrc), 'LinkStudioPage must NOT ask for GitHub tokens');

// 6. Ensure no sponsored outbound Amazon link uses noreferrer (must pass HTTP Referer to Amazon)
const indexHtml = fs.readFileSync(path.resolve('index.html'), 'utf8');
assert.ok(indexHtml.includes('name="referrer" content="strict-origin-when-cross-origin"'), 'Missing explicit referrer policy in index.html');

function walkFiles(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walkFiles(full));
    else if (/\.(jsx?|tsx?)$/.test(entry.name)) out.push(full);
  }
  return out;
}
for (const file of walkFiles(path.resolve('src'))) {
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(!/rel="[^"]*noreferrer[^"]*sponsored[^"]*"|rel="[^"]*sponsored[^"]*noreferrer[^"]*"/i.test(src), `Found noreferrer on sponsored link in ${file}`);
}

console.log(`ALL TESTS PASSED (${products.length} products, ASIN, untagged auto-tag, amzn.to, amzn.in/d/, share-text, zero GitHub token, Referer policy verified).`);
