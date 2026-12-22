import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Wand2
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import {
  buildInstagramCaption,
  buildWhatsAppCaption,
  buildWhatsAppShareUrl,
  validateAffiliateUrl
} from '../utils/amazonCompliance.js';
import { extractProductNameFromUrl } from '../utils/autoProductWriter.js';
import { buildShortGoLink, cleanAmazonAffiliateUrl } from '../utils/shareLinkCodec.js';
import { generateSocialCardDataUrl } from '../utils/canvasCardGenerator.js';
import { trackEvent } from '../utils/analytics.js';

export default function LinkStudioPage({ products, onAddProduct, onNotify }) {
  const [rawUrl, setRawUrl] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [copied, setCopied] = useState('');
  const [downloading, setDownloading] = useState('');

  // Support Android PWA Web Share Target prefill
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('url') || params.get('text') || '';
    const match = shared.match(/https?:\/\/[^\s]+/);
    if (match) {
      setRawUrl(match[0]);
      const t = extractProductNameFromUrl(match[0]);
      if (t) setCustomTitle(t);
    }
  }, []);

  const validation = useMemo(() => validateAffiliateUrl(rawUrl), [rawUrl]);
  const autoTitle = useMemo(() => extractProductNameFromUrl(rawUrl), [rawUrl]);
  const finalTitle = customTitle.trim() || autoTitle || 'Recommended Product on Amazon.in';

  const originBase =
    typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}`
      : siteConfig.siteUrl;

  const cleanedAmazonUrl = useMemo(
    () => (validation.valid ? cleanAmazonAffiliateUrl(rawUrl, siteConfig.associateTag) : ''),
    [rawUrl, validation.valid]
  );

  const shareableLink = useMemo(
    () => (validation.valid ? buildShortGoLink(rawUrl, originBase, customTitle.trim()) : ''),
    [rawUrl, validation.valid, originBase, customTitle]
  );

  const previewProduct = useMemo(
    () => ({
      slug: 'shared-find',
      title: finalTitle,
      subtitle: `Shared via ${siteConfig.brandName}. Tap to view live price, offers & reviews directly on Amazon.in.`,
      highlights: ['Direct Amazon.in product link', 'Transparent affiliate disclosure', 'Zero hidden redirects'],
      image: 'images/hero-pantry.jpg',
      valueTier: 'Verified Referral',
      affiliateUrl: cleanedAmazonUrl
    }),
    [finalTitle, cleanedAmazonUrl]
  );

  const waCaption = shareableLink ? buildWhatsAppCaption(previewProduct, shareableLink) : '';
  const igCaption = shareableLink ? buildInstagramCaption(previewProduct, shareableLink) : '';

  const copy = async (key, text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      trackEvent('copy', 'studio-link', key);
      setCopied(key);
      onNotify?.(label);
      setTimeout(() => setCopied(''), 1800);
    } catch {
      onNotify?.('Copy blocked — please select and copy manually.');
    }
  };

  const downloadCard = async (format) => {
    setDownloading(format);
    try {
      const dataUrl = await generateSocialCardDataUrl(previewProduct, format);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `vega-finds-${format}.png`;
      a.click();
      trackEvent('card_download', 'studio-link', format);
      onNotify?.(`Downloaded IG ${format === 'story' ? 'Story (9:16)' : 'Post (1:1)'} card!`);
    } finally {
      setDownloading('');
    }
  };

  return (
    <main>
      <section className="studio-header-band" style={{ paddingBottom: '1.6rem' }}>
        <div className="container">
          <div className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>
            100% Client-Side · Zero GitHub Actions · Store ID: {siteConfig.associateTag}
          </div>
          <h1 className="display-title" style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.7rem)', marginTop: '0.3rem' }}>
            Affiliate Link Generator
          </h1>
          <p style={{ margin: '0.5rem 0 0', color: 'var(--ink-secondary)', maxWidth: '62ch', fontSize: '0.94rem' }}>
            Paste any <strong>amazon.in</strong> or <strong>amzn.to</strong> affiliate link below. Instantly get a short, clean <strong>Vega Finds</strong> link that opens a compliant recommendation page directly pointing to your referred product — <strong>no rebuilds, no server, no GitHub compute.</strong>
          </p>
        </div>
      </section>

      <section className="section-block" style={{ borderBottom: 'none', paddingTop: '1.8rem' }}>
        <div className="container" style={{ maxWidth: '860px', display: 'grid', gap: '1.4rem' }}>
          {/* STEP 1: PASTE LINK */}
          <div className="flat-panel" style={{ display: 'grid', gap: '1rem' }}>
            <div className="field">
              <label htmlFor="studio-affiliate-url">1. Paste Your Amazon Affiliate Link</label>
              <input
                id="studio-affiliate-url"
                type="url"
                className="studio-input-lg"
                style={{ width: '100%' }}
                placeholder="https://www.amazon.in/dp/B0EXAMPLE?tag=vegafinds-21  or  https://amzn.to/..."
                value={rawUrl}
                onChange={(e) => setRawUrl(e.target.value)}
                onPaste={(e) => {
                  const pasted = (e.clipboardData.getData('text') || '').trim();
                  if (pasted) {
                    e.preventDefault();
                    setRawUrl(pasted);
                    const detected = extractProductNameFromUrl(pasted);
                    if (detected && !customTitle) setCustomTitle(detected);
                  }
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="studio-custom-title">2. Product Name (Optional — Auto-filled from link)</label>
              <input
                id="studio-custom-title"
                type="text"
                placeholder={autoTitle || 'e.g. Bru Instant Coffee 200g'}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
              />
            </div>

            {/* Quick Test */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              <span className="eyebrow-mono" style={{ fontSize: '0.62rem', color: 'var(--ink-muted)' }}>Test link:</span>
              <button
                type="button"
                className="filter-pill"
                style={{ fontSize: '0.73rem', padding: '0.28rem 0.65rem' }}
                onClick={() => {
                  const sample = 'https://www.amazon.in/Cothas-Speciality-Blend-Filter-Coffee-500g/dp/B0EXAMPLE1?tag=vegafinds-21';
                  setRawUrl(sample);
                  setCustomTitle('Cothas Speciality Blend Filter Coffee 500g');
                }}
              >
                Sample Amazon.in ASIN
              </button>
              <button
                type="button"
                className="filter-pill"
                style={{ fontSize: '0.73rem', padding: '0.28rem 0.65rem' }}
                onClick={() => {
                  const sample = 'https://amzn.to/3AbCdEf';
                  setRawUrl(sample);
                  setCustomTitle('My Recommended Staple');
                }}
              >
                Sample amzn.to Shortlink
              </button>
            </div>

            {rawUrl.trim() && (
              <div className={`status-box ${!validation.valid ? 'error' : validation.status === 'verified' ? 'verified' : 'warning'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                  {!validation.valid ? <ShieldAlert size={16} /> : validation.status === 'verified' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                  <span>{validation.message}</span>
                </div>
                {cleanedAmazonUrl && (
                  <div style={{ fontSize: '0.76rem', wordBreak: 'break-all' }}>
                    Destination (cleaned, tag preserved): <code>{cleanedAmazonUrl}</code>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STEP 2: GENERATED SHAREABLE LINK */}
          {validation.valid && shareableLink && (
            <div className="flat-panel" style={{ display: 'grid', gap: '1.1rem', borderColor: 'var(--brand-green)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div className="eyebrow-mono" style={{ color: 'var(--brand-green)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Wand2 size={14} /> Your Shareable Vega Finds Link Is Ready
                </div>
                <span className="status-chip live">Works Instantly Everywhere</span>
              </div>

              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <input
                  id="generated-share-url"
                  type="text"
                  readOnly
                  value={shareableLink}
                  style={{
                    flex: '1 1 280px',
                    padding: '0.82rem 0.9rem',
                    border: '1px solid var(--brand-green)',
                    borderRadius: '2px',
                    background: 'var(--brand-green-soft)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    fontWeight: 500
                  }}
                />
                <button
                  type="button"
                  id="copy-generated-url-btn"
                  className="btn-dark"
                  onClick={() => copy('link', shareableLink, 'Shareable Vega Finds link copied!')}
                >
                  {copied === 'link' ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied === 'link' ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.6rem' }}>
                <a
                  href={buildWhatsAppShareUrl(waCaption)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  onClick={() => trackEvent('share', 'studio-link', 'whatsapp')}
                >
                  <MessageCircle size={15} />
                  <span>Share on WhatsApp</span>
                </a>
                <a
                  href={shareableLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                >
                  <ExternalLink size={15} />
                  <span>Test Link Now</span>
                </a>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => copy('ig', igCaption, 'Compliant Instagram caption copied!')}
                >
                  <Copy size={15} />
                  <span>{copied === 'ig' ? 'Copied!' : 'Copy IG Caption'}</span>
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ justifyContent: 'center' }}
                  onClick={() => downloadCard('story')}
                  disabled={Boolean(downloading)}
                >
                  <Download size={14} />
                  <span>{downloading === 'story' ? 'Rendering...' : 'IG Story PNG'}</span>
                </button>
              </div>

              <div className="status-box verified" style={{ fontSize: '0.78rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <ShieldCheck size={15} /> Why This Follows Amazon Rules &amp; Won&apos;t Get You Banned
                </div>
                <ul style={{ margin: '0.2rem 0 0', paddingLeft: '1.1rem', display: 'grid', gap: '0.2rem' }}>
                  <li><strong>No blind auto-redirect:</strong> Visitors land on a genuine Vega Finds referral page showing the product name and disclosure before tapping to Amazon.in.</li>
                  <li><strong>Required wording included:</strong> &ldquo;{siteConfig.disclosureShort}&rdquo; appears on the page and in WhatsApp/IG captions.</li>
                  <li><strong>No static prices, no fake ratings, no scraped images:</strong> Live details load strictly on Amazon.in.</li>
                </ul>
              </div>
            </div>
          )}

          {/* Direct check link note */}
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span>Zero GitHub Actions minutes used — everything runs inside the browser.</span>
            {cleanedAmazonUrl && (
              <a href={cleanedAmazonUrl} target="_blank" rel="noopener noreferrer sponsored" style={{ color: 'var(--brand-green)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                Verify destination on Amazon.in <ArrowUpRight size={13} />
              </a>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
