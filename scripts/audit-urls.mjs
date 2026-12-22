import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const TAG = 'vegafinds-21';
const products = JSON.parse(fs.readFileSync(path.resolve('src/data/products.json'), 'utf8'));
const collections = JSON.parse(fs.readFileSync(path.resolve('src/data/collections.json'), 'utf8'));
const guides = JSON.parse(fs.readFileSync(path.resolve('src/data/guides.json'), 'utf8'));

const seenSlugs = new Set();
let directAsinCount = 0;
let searchLinkCount = 0;
const issues = [];

for (const [i, p] of products.entries()) {
  if (!p.slug) issues.push(`#${i}: missing slug`);
  if (seenSlugs.has(p.slug)) issues.push(`#${i}: duplicate slug ${p.slug}`);
  seenSlugs.add(p.slug);

  let u;
  try {
    u = new URL(p.affiliateUrl);
  } catch {
    issues.push(`${p.slug}: invalid URL ${p.affiliateUrl}`);
    continue;
  }

  if (u.protocol !== 'https:') issues.push(`${p.slug}: non-HTTPS URL`);
  if (!/(^|\.)amazon\.in$/i.test(u.hostname)) issues.push(`${p.slug}: non-amazon.in host ${u.hostname}`);

  const tag = u.searchParams.get('tag');
  if (tag !== TAG) issues.push(`${p.slug}: wrong/missing tag "${tag}" (expected "${TAG}")`);
  if (/yourtag-21|example\.com|localhost/i.test(p.affiliateUrl)) issues.push(`${p.slug}: placeholder URL text`);

  if (/\/dp\/[A-Z0-9]{10}/i.test(u.pathname)) directAsinCount++;
  else if (u.pathname === '/s' && u.searchParams.get('k')) searchLinkCount++;
  else issues.push(`${p.slug}: unexpected URL path ${u.pathname}`);

  // No static ₹ prices or fake star ratings
  const blob = JSON.stringify({ title: p.title, subtitle: p.subtitle, story: p.editorialStory, why: p.whyItMadeTheEdit, highlights: p.highlights });
  if (/₹|\bRs\.?\s*\d+|\d\.\d\s*stars?|★/i.test(blob)) {
    issues.push(`${p.slug}: contains static price or star rating`);
  }

  // Image assets exist
  if (!fs.existsSync(path.resolve('public', p.image))) issues.push(`${p.slug}: missing image ${p.image}`);
  if (!fs.existsSync(path.resolve('public', p.ogImage))) issues.push(`${p.slug}: missing ogImage ${p.ogImage}`);
}

// Verify collections & guides only point to valid slugs
for (const c of collections) {
  for (const s of c.productSlugs) {
    if (!seenSlugs.has(s)) issues.push(`collection ${c.id}: broken slug "${s}"`);
  }
}
for (const g of guides) {
  for (const r of g.comparisonRows) {
    if (!seenSlugs.has(r.slug)) issues.push(`guide ${g.id}: broken slug "${r.slug}"`);
  }
}

if (issues.length > 0) {
  console.error('URL & COMPLIANCE AUDIT FAILED:');
  for (const iss of issues) console.error(' -', iss);
  process.exit(1);
}

console.log(`AUDIT PASSED: ${products.length} products verified`);
console.log(`  - Tracking tag: ${TAG} (100% present & exact)`);
console.log(`  - Direct /dp/ASIN links: ${directAsinCount}`);
console.log(`  - Clean amazon.in/s?k= discovery links: ${searchLinkCount}`);
console.log(`  - Collections verified: ${collections.length}`);
console.log(`  - Buying & comparison guides verified: ${guides.length}`);
console.log(`  - Static prices / fake star ratings: 0`);
console.log(`  - Broken internal slugs or missing images: 0`);
