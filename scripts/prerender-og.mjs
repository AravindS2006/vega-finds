import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const templatePath = path.join(distDir, 'index.html');
const productsPath = path.resolve('src/data/products.json');

if (!fs.existsSync(templatePath)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');
const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

const siteOrigin = (process.env.SITE_URL || 'https://aravinds2006.github.io/vega-finds').replace(/\/$/, '');
const disclosure = 'As an Amazon Associate I earn from qualifying purchases.';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function injectMeta(html, { title, description, imageUrl, pageUrl }) {
  return html
    .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(title)}</title>`)
    .replace(
      /<meta name="description" content=".*?"\s*\/?>/,
      `<meta name="description" content="${escapeHtml(description)}" />`
    )
    .replace(
      /<meta property="og:title" content=".*?"\s*\/?>/,
      `<meta property="og:title" content="${escapeHtml(title)}" />`
    )
    .replace(
      /<meta property="og:description" content=".*?"\s*\/?>/,
      `<meta property="og:description" content="${escapeHtml(description)}" />`
    )
    .replace(
      /<meta property="og:image" content=".*?"\s*\/?>/,
      `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`
    )
    .replace(
      /<meta name="twitter:title" content=".*?"\s*\/?>/,
      `<meta name="twitter:title" content="${escapeHtml(title)}" />`
    )
    .replace(
      /<meta name="twitter:description" content=".*?"\s*\/?>/,
      `<meta name="twitter:description" content="${escapeHtml(description)}" />`
    )
    .replace(
      /<meta property="og:type" content=".*?"\s*\/?>/,
      `<meta property="og:type" content="article" />\n    <meta property="og:url" content="${escapeHtml(pageUrl)}" />`
    );
}

// 1. Pre-render every product showcase page for rich WhatsApp & Instagram link previews
for (const product of products) {
  const dir = path.join(distDir, 'p', product.slug);
  fs.mkdirSync(dir, { recursive: true });
  const ogImg = `${siteOrigin}/${(product.ogImage || product.image).replace(/^\.?\//, '')}`;
  const pageUrl = `${siteOrigin}/p/${product.slug}/`;
  const html = injectMeta(template, {
    title: `${product.title} — Vega Finds`,
    description: `${product.subtitle} ${disclosure}`,
    imageUrl: ogImg,
    pageUrl
  });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  console.log(`Pre-rendered OG page: dist/p/${product.slug}/index.html`);
}

// 2. Pre-render core static routes for direct navigation without 404
const routes = [
  { slug: 'collections', title: 'Maligai Bundles & Comparisons — Vega Finds', desc: `Curated monthly Tamil Nadu grocery baskets and comparisons. ${disclosure}` },
  { slug: 'guides', title: 'Buying Guides & Comparison Guides — Vega Finds', desc: `Original Tamil Nadu grocery buying guides: filter coffee, cold-pressed oils, rice grains, and detergents. ${disclosure}` },
  { slug: 'studio', title: 'Affiliate Link Tool — Vega Finds', desc: `Convert Amazon.in affiliate links into compliant Vega Finds referral links for WhatsApp. ${disclosure}` },
  { slug: 'partner', title: 'Brand Partnerships — Vega Finds', desc: `Collaborate with Vega Finds on editorial showcases for Tamil Nadu households. ${disclosure}` },
  { slug: 'legal', title: 'Disclosures & Privacy — Vega Finds', desc: `${disclosure} Transparency, editorial standards, and privacy policy.` }
];

for (const r of routes) {
  const dir = path.join(distDir, r.slug);
  fs.mkdirSync(dir, { recursive: true });
  const html = injectMeta(template, {
    title: r.title,
    description: r.desc,
    imageUrl: `${siteOrigin}/og/hero-pantry.jpg`,
    pageUrl: `${siteOrigin}/${r.slug}/`
  });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}

// 3. GitHub Pages SPA fallback (404.html) so /preview?d=... and deep links always load
fs.writeFileSync(path.join(distDir, '404.html'), template, 'utf8');
console.log('Generated dist/404.html SPA fallback for GitHub Pages.');
