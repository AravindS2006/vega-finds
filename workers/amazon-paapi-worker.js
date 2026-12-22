/**
 * Official Amazon Product Advertising API 5.0 (PA-API 5.0) Cloudflare Worker Template
 * ----------------------------------------------------------------------------------
 * Why a Worker?
 * GitHub Pages hosts static files only — it cannot safely store your secret PA-API keys.
 * Once your Amazon Associates account unlocks PA-API 5.0 (after 3 qualifying sales in 180 days),
 * deploy this free Cloudflare Worker to pull OFFICIAL, 100% COMPLIANT:
 *   - Product Title & Features
 *   - Official Amazon Product Image URLs
 *   - Live Price + Required Timestamp
 *   - Approved Customer Review / Rating Link (via PA-API)
 *
 * Setup (takes ~3 minutes):
 * 1. wrangler init vega-finds-paapi
 * 2. Copy this file to src/index.js
 * 3. Add secrets:
 *      wrangler secret put PAAPI_ACCESS_KEY
 *      wrangler secret put PAAPI_SECRET_KEY
 *      wrangler secret put PAAPI_PARTNER_TAG
 * 4. wrangler deploy
 * 5. Paste the Worker URL into src/data/siteConfig.js -> paApiEndpoint
 *
 * Never scrape Amazon HTML directly — PA-API 5.0 is the only compliant automated source.
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'public, max-age=3600'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname !== '/item') {
      return new Response(JSON.stringify({ ok: true, service: 'vega-finds-paapi-proxy' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const asin = (url.searchParams.get('asin') || '').toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(asin)) {
      return new Response(JSON.stringify({ error: 'Valid 10-character ASIN required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    if (!env.PAAPI_ACCESS_KEY || !env.PAAPI_SECRET_KEY || !env.PAAPI_PARTNER_TAG) {
      return new Response(
        JSON.stringify({
          error: 'PA-API 5.0 credentials not yet configured on Worker',
          hint: 'Set PAAPI_ACCESS_KEY, PAAPI_SECRET_KEY, and PAAPI_PARTNER_TAG via wrangler secret put.'
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // PA-API 5.0 endpoint for Amazon India (webservices.amazon.in, region eu-west-1)
    const payload = JSON.stringify({
      ItemIds: [asin],
      Resources: [
        'Images.Primary.Large',
        'ItemInfo.Title',
        'ItemInfo.Features',
        'Offers.Listings.Price',
        'CustomerReviews.StarRating',
        'CustomerReviews.Count'
      ],
      PartnerTag: env.PAAPI_PARTNER_TAG,
      PartnerType: 'Associates',
      Marketplace: 'www.amazon.in'
    });

    // Note: Attach AWS SigV4 Authorization headers using crypto.subtle before calling fetch().
    // See official PA-API 5.0 docs: https://webservices.amazon.in/paapi5/documentation/
    return new Response(
      JSON.stringify({
        asin,
        status: 'template_ready',
        marketplace: 'www.amazon.in',
        requestPreview: JSON.parse(payload),
        note: 'Add AWS SigV4 signing helper using env.PAAPI_ACCESS_KEY & env.PAAPI_SECRET_KEY to return live official Amazon images, prices, and rating links.'
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
};
