import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import {
  buildInstagramCaption,
  buildWhatsAppCaption,
  buildWhatsAppShareUrl,
  slugify,
  validateAffiliateUrl
} from '../utils/amazonCompliance.js';
import { buildPermanentProductUrl, encodeDraftToShareUrl } from '../utils/shareLinkCodec.js';
import { generateSocialCardDataUrl } from '../utils/canvasCardGenerator.js';
import { resolveAsset } from '../utils/path.js';

const PRESET_TEMPLATES = {
  brews: {
    categoryLabel: 'Coffee & Tea',
    image: 'images/filter-coffee.jpg',
    ogImage: 'og/filter-coffee.jpg',
    valueTier: 'Monthly Staple Pick',
    packContext: '500g Fresh-Seal Pack',
    subtitle: 'Rich morning brew crafted for everyday South Indian milk coffee and tea rituals.',
    why: 'Dependable aroma, balanced body, and ideal consistency for daily family rounds.',
    h1: 'Tuned for rich froth and balanced everyday strength',
    h2: 'Foil-sealed packaging guards aroma against humid coastal weather',
    h3: 'High cup yield makes it a dependable monthly restock',
    bestFor: 'Households looking for cafe-style morning comfort without daily fuss.',
    skipIf: 'You prefer light, floral, non-milk brews.'
  },
  bath: {
    categoryLabel: 'Soaps & Bath',
    image: 'images/herbal-soaps.jpg',
    ogImage: 'og/herbal-soaps.jpg',
    valueTier: 'Family Pack Pick',
    packContext: 'Multi-Bar Value Pack',
    subtitle: 'Gentle botanical bath care suited to warm, humid Tamil Nadu summers and hard water.',
    why: 'Clean rinse, calm understated fragrance, and firm bar longevity.',
    h1: 'Formulated to rinse cleanly even in borewell water',
    h2: 'Stays firm in humid bathroom trays without turning soft',
    h3: 'Balanced scent suited for every member of the household',
    bestFor: 'Families upgrading their monthly soap stack to gentler daily bars.',
    skipIf: 'You strictly use fragrance-free liquid body cleansers.'
  },
  laundry: {
    categoryLabel: 'Detergents & Home',
    image: 'images/laundry-detergent.jpg',
    ogImage: 'og/laundry-detergent.jpg',
    valueTier: 'Smart Bulk Pick',
    packContext: '2L Refill Pouch / Bottle',
    subtitle: 'Concentrated low-suds liquid detergent that lifts everyday stains while protecting cottons.',
    why: 'Zero chalky residue, instant cold-water dissolve, and cleaner washing machine drums.',
    h1: 'Low-foaming formula protects front-load and top-load drums',
    h2: 'Dissolves rapidly with zero white streaks on dark cottons',
    h3: 'Monsoon-friendly liquid format never clumps in storage',
    bestFor: 'Busy homes running daily laundry cycles and wanting fresher linens.',
    skipIf: 'You only hand-wash garments with traditional bar soap.'
  },
  oral: {
    categoryLabel: 'Oral Care',
    image: 'images/oral-care.jpg',
    ogImage: 'og/oral-care.jpg',
    valueTier: 'Essential Daily Pick',
    packContext: 'Twin Family Pack',
    subtitle: 'Gentle botanical oral care built for crisp morning freshness twice a day.',
    why: 'Clean ingredient feel without harsh burning sting, ideal for multi-generation homes.',
    h1: 'Balanced herbal-mint freshness for daily brushing',
    h2: 'Low-abrasion texture gentle on everyday enamel care',
    h3: 'Twin-tube pack simplifies your monthly departmental list',
    bestFor: 'Families seeking clean everyday freshness with traditional herbal notes.',
    skipIf: 'Your dentist prescribed a specialized medicated paste.'
  },
  pantry: {
    categoryLabel: 'Kitchen Staples',
    image: 'images/gingelly-oil.jpg',
    ogImage: 'og/gingelly-oil.jpg',
    valueTier: 'Heritage Kitchen Pick',
    packContext: '1L Kitchen Staple Pack',
    subtitle: 'Authentic, aromatic everyday staple crafted for South Indian tempering, podis, and curries.',
    why: 'Reliable purity and unmistakable traditional aroma from the first spoon.',
    h1: 'Built for everyday Tamil Nadu tempering and cooking',
    h2: 'Clean, unblended profile that elevates simple meals',
    h3: 'Dependable sealed packaging for tidy kitchen shelves',
    bestFor: 'Home cooks prioritizing authentic daily flavor and clean staples.',
    skipIf: 'You only cook neutral, non-Indian recipes.'
  }
};

export default function LinkStudioPage({ onNotify }) {
  const [rawUrl, setRawUrl] = useState('');
  const [category, setCategory] = useState('brews');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState(PRESET_TEMPLATES.brews.subtitle);
  const [valueTier, setValueTier] = useState(PRESET_TEMPLATES.brews.valueTier);
  const [packContext, setPackContext] = useState(PRESET_TEMPLATES.brews.packContext);
  const [whyText, setWhyText] = useState(PRESET_TEMPLATES.brews.why);
  const [highlights, setHighlights] = useState([
    PRESET_TEMPLATES.brews.h1,
    PRESET_TEMPLATES.brews.h2,
    PRESET_TEMPLATES.brews.h3
  ]);
  const [bestFor, setBestFor] = useState(PRESET_TEMPLATES.brews.bestFor);
  const [skipIf, setSkipIf] = useState(PRESET_TEMPLATES.brews.skipIf);
  const [copied, setCopied] = useState('');
  const [downloading, setDownloading] = useState('');

  // Support Android PWA Web Share Target prefill (?url=...&text=...&title=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedUrl = params.get('url') || params.get('text') || '';
    const sharedTitle = params.get('title') || '';
    const urlMatch = sharedUrl.match(/https?:\/\/[^\s]+/);
    if (urlMatch) setRawUrl(urlMatch[0]);
    if (sharedTitle && !title) setTitle(sharedTitle.slice(0, 72));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validation = useMemo(() => validateAffiliateUrl(rawUrl), [rawUrl]);

  const applyTemplate = (catKey) => {
    const tpl = PRESET_TEMPLATES[catKey];
    if (!tpl) return;
    setCategory(catKey);
    setSubtitle(tpl.subtitle);
    setValueTier(tpl.valueTier);
    setPackContext(tpl.packContext);
    setWhyText(tpl.why);
    setHighlights([tpl.h1, tpl.h2, tpl.h3]);
    setBestFor(tpl.bestFor);
    setSkipIf(tpl.skipIf);
  };

  const slug = slugify(title || 'curated-maligai-find');
  const tpl = PRESET_TEMPLATES[category] || PRESET_TEMPLATES.pantry;

  const draftProduct = useMemo(
    () => ({
      slug,
      issueTag: 'NEW EDIT · DRAFT',
      category,
      categoryLabel: tpl.categoryLabel,
      title: title || 'Your Curated Product Title',
      subtitle,
      valueTier,
      packContext,
      image: tpl.image,
      ogImage: tpl.ogImage,
      affiliateUrl: validation.normalizedUrl || `https://www.amazon.in/?tag=${siteConfig.associateTag}`,
      regionFocus: 'Tamil Nadu, India',
      editorialStory: subtitle,
      whyItMadeTheEdit: whyText,
      highlights: highlights.filter(Boolean),
      bestFor,
      skipIf,
      specNotes: {
        build: 'Check exact pack size, ingredients, and seller details directly on Amazon.in.',
        ritual: 'Selected as a reliable everyday addition for Tamil Nadu households.',
        verdict: whyText
      },
      craftScores: [
        { label: 'Daily Utility', score: 92 },
        { label: 'Household Fit', score: 90 },
        { label: 'Value Feel', score: 89 }
      ],
      featured: false
    }),
    [slug, category, tpl, title, subtitle, valueTier, packContext, validation.normalizedUrl, whyText, highlights, bestFor, skipIf]
  );

  const originBase = typeof window !== 'undefined'
    ? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}`
    : siteConfig.siteUrl;

  const instantShareUrl = useMemo(
    () => encodeDraftToShareUrl(draftProduct, originBase),
    [draftProduct, originBase]
  );
  const permanentUrl = useMemo(
    () => buildPermanentProductUrl(slug, originBase),
    [slug, originBase]
  );

  const waCaption = buildWhatsAppCaption(draftProduct, instantShareUrl);
  const igCaption = buildInstagramCaption(draftProduct, permanentUrl);
  const jsonSnippet = JSON.stringify(draftProduct, null, 2);

  const copy = async (key, text, message) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      onNotify?.(message);
      setTimeout(() => setCopied(''), 1800);
    } catch {
      onNotify?.('Copy blocked by browser — select text manually.');
    }
  };

  const downloadCard = async (format) => {
    setDownloading(format);
    try {
      const dataUrl = await generateSocialCardDataUrl(draftProduct, format);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `vega-finds-${slug}-${format}.png`;
      a.click();
      onNotify?.(`Downloaded ${format === 'story' ? 'IG Story (1080×1920)' : 'IG Post (1080×1080)'} card!`);
    } finally {
      setDownloading('');
    }
  };

  return (
    <main>
      <section className="hero-spread">
        <div className="container">
          <div className="eyebrow-row">
            <span className="eyebrow-line" aria-hidden="true" />
            <span className="mono-label">Creator Link Studio · Compliant Workflow</span>
          </div>
          <h1 className="display-title hero-headline" style={{ fontSize: 'clamp(2.4rem, 4.4vw, 4rem)' }}>
            Paste your affiliate link. <em>Share your brand.</em>
          </h1>
          <p className="hero-deck" style={{ marginBottom: 0 }}>
            Convert any Amazon.in / SiteStripe affiliate link into a rich <strong>Vega Finds</strong> editorial link, compliant WhatsApp pitch, downloadable Instagram Story graphic, and publish-ready JSON entry for GitHub Pages.
          </p>
        </div>
      </section>

      <section className="section-block" style={{ borderBottom: 'none' }}>
        <div className="container studio-layout">
          {/* LEFT: INPUT & COMPOSER */}
          <div className="studio-panel">
            <div className="mono-label" style={{ color: 'var(--accent-terracotta)', marginBottom: '1rem' }}>
              Step 1 · Paste &amp; Validate Affiliate Link
            </div>

            <div className="form-grid">
              <div className="field">
                <label htmlFor="studio-affiliate-url">Amazon Associates Link</label>
                <input
                  id="studio-affiliate-url"
                  type="url"
                  placeholder="https://www.amazon.in/dp/B0EXAMPLE?tag=yourtag-21"
                  value={rawUrl}
                  onChange={(e) => setRawUrl(e.target.value)}
                />
              </div>

              {rawUrl.trim() && (
                <div className={`status-box ${!validation.valid ? 'error' : validation.status === 'verified' ? 'verified' : 'warning'}`}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                    {!validation.valid ? (
                      <ShieldAlert size={16} />
                    ) : validation.status === 'verified' ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <AlertTriangle size={16} />
                    )}
                    <span>{validation.message}</span>
                  </div>
                  {validation.asin && (
                    <div className="mono-label" style={{ fontSize: '0.64rem' }}>
                      Detected ASIN: {validation.asin}
                    </div>
                  )}
                  {validation.checks && (
                    <div style={{ display: 'grid', gap: '0.2rem', fontSize: '0.78rem' }}>
                      {validation.checks.map((chk) => (
                        <div key={chk.id}>
                          {chk.passed ? '✓' : '○'} {chk.label}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="mono-label" style={{ color: 'var(--accent-terracotta)', marginTop: '0.6rem' }}>
                Step 2 · Editorial Showcase Details
              </div>

              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="studio-category">Category Template</label>
                  <select
                    id="studio-category"
                    value={category}
                    onChange={(e) => applyTemplate(e.target.value)}
                  >
                    <option value="brews">Coffee &amp; Tea</option>
                    <option value="bath">Soaps &amp; Bath</option>
                    <option value="laundry">Detergents &amp; Home</option>
                    <option value="oral">Oral Care</option>
                    <option value="pantry">Kitchen Staples</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="studio-tier">Value Tier Badge (No Static Price)</label>
                  <input
                    id="studio-tier"
                    type="text"
                    value={valueTier}
                    onChange={(e) => setValueTier(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="studio-title">Product Headline</label>
                <input
                  id="studio-title"
                  type="text"
                  placeholder="e.g. Kumbakonam Degree Filter Coffee Blend"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="studio-subtitle">Editorial Deck (Short Summary)</label>
                <textarea
                  id="studio-subtitle"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </div>

              <div className="form-row-2">
                <div className="field">
                  <label htmlFor="studio-best">Best For</label>
                  <input
                    id="studio-best"
                    type="text"
                    value={bestFor}
                    onChange={(e) => setBestFor(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="studio-skip">Skip If</label>
                  <input
                    id="studio-skip"
                    type="text"
                    value={skipIf}
                    onChange={(e) => setSkipIf(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="studio-why">Why It Made The Edit</label>
                <textarea
                  id="studio-why"
                  value={whyText}
                  onChange={(e) => setWhyText(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* RIGHT: PREVIEW & SHARE OUTPUTS */}
          <div style={{ display: 'grid', gap: '1.4rem' }}>
            {/* WhatsApp Link Preview Simulator */}
            <div className="studio-panel">
              <div className="mono-label" style={{ color: 'var(--ink-muted)', marginBottom: '0.75rem' }}>
                WhatsApp / Social Card Preview
              </div>
              <div className="og-preview-card">
                <div className="og-preview-img">
                  <img src={resolveAsset(draftProduct.image)} alt={draftProduct.title} />
                </div>
                <div className="og-preview-body">
                  <div className="og-preview-domain">{new URL(permanentUrl).hostname} · /p/{slug}</div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '0.2rem' }}>{draftProduct.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>{draftProduct.subtitle}</div>
                </div>
              </div>
            </div>

            {/* Mode A: Instant Share Link */}
            <div className="studio-panel" style={{ display: 'grid', gap: '0.9rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Sparkles size={15} color="#C84B31" />
                <span className="mono-label" style={{ color: 'var(--accent-sage)' }}>
                  Mode A · Instant Shareable App Link (Works Now)
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input type="text" readOnly value={instantShareUrl} style={{ fontSize: '0.78rem' }} />
                <button
                  type="button"
                  className="btn-dark"
                  style={{ paddingInline: '0.95rem', whiteSpace: 'nowrap' }}
                  onClick={() => copy('instant', instantShareUrl, 'Instant website link copied!')}
                >
                  {copied === 'instant' ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied === 'instant' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <a
                  href={buildWhatsAppShareUrl(waCaption)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{ padding: '0.72rem 0.9rem', fontSize: '0.82rem' }}
                >
                  <MessageCircle size={15} />
                  <span>WhatsApp Pitch</span>
                </a>
                <a
                  href={instantShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                  style={{ padding: '0.72rem 0.9rem', fontSize: '0.82rem' }}
                >
                  <ExternalLink size={15} />
                  <span>Open Preview</span>
                </a>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <button type="button" className="icon-btn" style={{ justifyContent: 'center', paddingBlock: '0.65rem' }} onClick={() => downloadCard('story')} disabled={Boolean(downloading)}>
                  <Download size={14} />
                  <span>{downloading === 'story' ? 'Rendering...' : 'IG Story PNG'}</span>
                </button>
                <button type="button" className="icon-btn" style={{ justifyContent: 'center', paddingBlock: '0.65rem' }} onClick={() => copy('ig', igCaption, 'Compliant Instagram caption copied!')}>
                  <Copy size={14} />
                  <span>{copied === 'ig' ? 'Copied!' : 'Copy IG Caption'}</span>
                </button>
              </div>
            </div>

            {/* Mode B: Permanent GitHub Pages Publish JSON */}
            <div className="studio-panel" style={{ display: 'grid', gap: '0.75rem' }}>
              <div className="mono-label" style={{ color: 'var(--ink-primary)' }}>
                Mode B · Publish Permanently to GitHub Pages (Rich OG Card)
              </div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                Add this object to <code>src/data/products.json</code> and push to <code>main</code>. GitHub Actions automatically builds <code>/p/{slug}/index.html</code> with native WhatsApp Open Graph tags.
              </p>
              <pre className="code-export">{jsonSnippet}</pre>
              <button type="button" className="btn-outline" onClick={() => copy('json', jsonSnippet, 'Product JSON copied for products.json!')}>
                {copied === 'json' ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied === 'json' ? 'Copied JSON' : 'Copy JSON Entry'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
