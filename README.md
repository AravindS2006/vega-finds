# Vega Finds

> **The Modern Tamil Nadu Pantry & Daily Edit** — An Amazon Associates-compliant editorial curation magazine & Progressive Web App (PWA) for everyday departmental store staples, South Indian brews, soaps, detergents, oral care, and kitchen essentials.

## Key Features
- **Anti-Generic Editorial Design:** Warm alabaster paper, espresso charcoal ink, burnt terracotta CTAs, `Instrument Serif` display typography, and custom unbranded studio photography.
- **Built for Amazon Associates India (`amazon.in`):** Exact mandatory disclosure (`"As an Amazon Associate I earn from qualifying purchases."`), link-level `(paid link)` labels, zero static prices, zero scraped star ratings, and zero blind redirects or cloaking.
- **Creator Paste-to-Share Link Studio (`/studio`):** Paste any `amazon.in` or `amzn.to` affiliate link, validate compliance automatically, preview the WhatsApp OG card, download a `1080×1920` Instagram Story or `1080×1080` Feed PNG card, and share a **Vega Finds** link instead of a raw Amazon URL.
- **Static Open Graph Pre-rendering:** Every product in `src/data/products.json` is pre-rendered to `/p/<slug>/index.html` with unique `og:title`, `og:description`, and compressed `1200×630` (< 110 KB) images for reliable WhatsApp & Instagram previews.
- **Progressive Web App (PWA):** Installable offline-ready app with Workbox caching and Android Web Share Target API support (share straight from Amazon app into `/studio`).

## Quick Setup
1. Your live Amazon Associates tag (`vegafinds-21`) is already configured in [`src/data/siteConfig.js`](src/data/siteConfig.js).
2. Add or edit curated products in [`src/data/products.json`](src/data/products.json).
3. Run locally:
   ```bash
   npm install
   npm run dev
   ```
4. Build & verify compliance:
   ```bash
   npm run build
   npm run test:compliance
   ```

## Deployment
- **GitHub Pages (Configured):** Push to `main` and `.github/workflows/deploy.yml` builds, pre-renders OG pages, verifies compliance, and deploys automatically.
- **Recommended Scale-Up Options:**
  - **Cloudflare Pages + Functions:** Free unlimited bandwidth + instant edge SSR OG tags for dynamically created links with zero rebuild delay.
  - **Vercel / Netlify:** Free tier with serverless functions and `@vercel/og` dynamic image generation.
  - **Custom Domain:** Connect a clean domain (e.g. `vegafinds.in`) for stronger social trust and higher click-through rates.
