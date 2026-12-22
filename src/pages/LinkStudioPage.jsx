import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wand2
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import {
  buildInstagramCaption,
  buildWhatsAppCaption,
  buildWhatsAppShareUrl
} from '../utils/amazonCompliance.js';
import { autoGenerateProductFromLink } from '../utils/autoProductWriter.js';
import { buildPermanentProductUrl, encodeDraftToShareUrl } from '../utils/shareLinkCodec.js';
import { generateSocialCardDataUrl } from '../utils/canvasCardGenerator.js';
import { resolveAsset } from '../utils/path.js';

const DEMO_LINKS = [
  {
    label: 'Filter Coffee',
    url: 'https://www.amazon.in/Cothas-Speciality-Blend-Filter-Coffee-500g/dp/B0EXAMPLE1?tag=vegafinds-21'
  },
  {
    label: 'Assam Tea',
    url: 'https://www.amazon.in/Strong-Assam-CTC-Cardamom-Tea-Powder-500g/dp/B0EXAMPLE2?tag=vegafinds-21'
  },
  {
    label: 'Sandalwood Soaps',
    url: 'https://www.amazon.in/Cold-Processed-Sandalwood-Vetiver-Bath-Soap-Pack-of-4/dp/B0EXAMPLE3?tag=vegafinds-21'
  },
  {
    label: 'Front-Load Detergent',
    url: 'https://www.amazon.in/Front-Load-Liquid-Laundry-Detergent-2L-Refill/dp/B0EXAMPLE4?tag=vegafinds-21'
  },
  {
    label: 'Gingelly Oil',
    url: 'https://www.amazon.in/Wood-Pressed-Gingelly-Sesame-Oil-1L/dp/B0EXAMPLE5?tag=vegafinds-21'
  }
];

export default function LinkStudioPage({ onNotify }) {
  const [rawUrl, setRawUrl] = useState('');
  const [generated, setGenerated] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [copied, setCopied] = useState('');
  const [downloading, setDownloading] = useState('');

  const runAutoGenerate = async (urlToProcess) => {
    const target = (urlToProcess ?? rawUrl).trim();
    if (!target) {
      onNotify?.('Paste an Amazon.in product link first.');
      return;
    }
    setGenerating(true);
    try {
      const result = await autoGenerateProductFromLink(target);
      setGenerated(result);
      onNotify?.(
        result.sourceMode === 'pa-api-live'
          ? 'Auto-generated using official Amazon PA-API 5.0!'
          : `Auto-wrote full showcase for "${result.product.title}"`
      );
    } finally {
      setGenerating(false);
    }
  };

  // Support Android PWA Web Share Target prefill (?url=...&text=...&title=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedUrl = params.get('url') || params.get('text') || '';
    const urlMatch = sharedUrl.match(/https?:\/\/[^\s]+/);
    if (urlMatch) {
      setRawUrl(urlMatch[0]);
      runAutoGenerate(urlMatch[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateField = (field, value) => {
    setGenerated((prev) =>
      prev
        ? {
            ...prev,
            product: {
              ...prev.product,
              [field]: value
            }
          }
        : prev
    );
  };

  const product = generated?.product || null;
  const validation = generated?.validation || null;

  const originBase =
    typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}`
      : siteConfig.siteUrl;

  const instantShareUrl = useMemo(
    () => (product ? encodeDraftToShareUrl(product, originBase) : ''),
    [product, originBase]
  );
  const permanentUrl = useMemo(
    () => (product ? buildPermanentProductUrl(product.slug, originBase) : ''),
    [product, originBase]
  );

  const waCaption = product ? buildWhatsAppCaption(product, instantShareUrl) : '';
  const igCaption = product ? buildInstagramCaption(product, permanentUrl) : '';
  const jsonSnippet = product ? JSON.stringify(product, null, 2) : '';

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
    if (!product) return;
    setDownloading(format);
    try {
      const dataUrl = await generateSocialCardDataUrl(product, format);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `vega-finds-${product.slug}-${format}.png`;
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
            <span className="mono-label">Zero-Typing Auto Studio · 1-Paste Workflow</span>
          </div>
          <h1 className="display-title hero-headline" style={{ fontSize: 'clamp(2.4rem, 4.4vw, 4rem)' }}>
            Paste one link. <em>We write everything.</em>
          </h1>
          <p className="hero-deck" style={{ marginBottom: 0 }}>
            Just drop any <strong>Amazon.in</strong> product link below. Vega Finds automatically detects the product name, category, pack size, and ASIN—then writes the full editorial review, highlights, Best For / Skip If verdict, WhatsApp pitch, Instagram Story card, and shareable website link automatically.
          </p>
        </div>
      </section>

      <section className="section-block" style={{ borderBottom: 'none' }}>
        <div className="container" style={{ display: 'grid', gap: '1.8rem' }}>
          {/* 1-PASTE INPUT BAR */}
          <div className="studio-panel" style={{ display: 'grid', gap: '1rem' }}>
            <div className="mono-label" style={{ color: 'var(--accent-terracotta)' }}>
              Step 1 · Paste Amazon.in Affiliate Link (Auto-Generates On Paste)
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <input
                id="studio-affiliate-url"
                type="url"
                placeholder="https://www.amazon.in/Product-Name-500g/dp/B0EXAMPLE?tag=vegafinds-21"
                value={rawUrl}
                onChange={(e) => setRawUrl(e.target.value)}
                onPaste={(e) => {
                  const pasted = (e.clipboardData.getData('text') || '').trim();
                  if (pasted) {
                    e.preventDefault();
                    setRawUrl(pasted);
                    if (/^https?:\/\//i.test(pasted)) {
                      runAutoGenerate(pasted);
                    }
                  }
                }}
                style={{
                  flex: '1 1 320px',
                  padding: '0.9rem 1rem',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-paper)',
                  fontSize: '0.95rem'
                }}
              />
              <button
                type="button"
                id="studio-autogenerate-btn"
                className="btn-primary"
                onClick={() => runAutoGenerate()}
                disabled={generating}
              >
                <Wand2 size={16} />
                <span>{generating ? 'Writing...' : 'Auto-Generate Showcase'}</span>
              </button>
            </div>

            {/* Quick 1-click demo links */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
              <span className="mono-label" style={{ fontSize: '0.62rem', color: 'var(--ink-muted)', marginRight: '0.25rem' }}>
                Try 1-click demo:
              </span>
              {DEMO_LINKS.map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  className="filter-pill"
                  style={{ padding: '0.32rem 0.72rem', fontSize: '0.75rem' }}
                  onClick={() => {
                    setRawUrl(demo.url);
                    runAutoGenerate(demo.url);
                  }}
                >
                  {demo.label}
                </button>
              ))}
            </div>

            {/* Honest Compliance & PA-API 5.0 Roadmap Notice */}
            <div className="status-box" style={{ background: 'var(--bg-paper)', color: 'var(--ink-secondary)', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, color: 'var(--ink-primary)' }}>
                <ShieldCheck size={15} color="#2D5A47" />
                <span>Why We Never Scrape Amazon HTML (Protecting Your Account)</span>
              </div>
              <p style={{ margin: 0, lineHeight: 1.5 }}>
                Scraping Amazon pages directly gets Associates accounts permanently banned. Right now, our <strong>Smart Auto-Writer</strong> parses your Amazon link URL and generates complete editorial copy + unbranded studio imagery immediately with zero typing. Once you make <strong>3 qualifying sales</strong> and unlock the official <strong>Amazon PA-API 5.0</strong>, paste your free Cloudflare Worker URL (template included in <code>workers/amazon-paapi-worker.js</code>) into <code>src/data/siteConfig.js</code> to automatically pull <strong>official Amazon photos, live prices, and approved ratings</strong>.
              </p>
            </div>
          </div>

          {/* AUTO-GENERATED OUTPUT */}
          {product && (
            <div className="studio-layout">
              {/* LEFT: AUTO-WRITTEN EDITORIAL DOCUMENT PREVIEW */}
              <div className="studio-panel" style={{ display: 'grid', gap: '1.15rem' }}>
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
                  {product.asin && (
                    <div className="mono-label" style={{ fontSize: '0.64rem' }}>
                      ASIN: {product.asin} · Category: {product.categoryLabel} · {product.packContext}
                    </div>
                  )}
                </div>

                <div>
                  <div className="mono-label" style={{ color: 'var(--accent-sage)', marginBottom: '0.3rem' }}>
                    Auto-Documented Editorial Draft · {generated.sourceMode === 'pa-api-live' ? 'Official PA-API 5.0' : 'Zero-Typing Smart Engine'}
                  </div>
                  <h2 className="display-title" style={{ fontSize: '2.1rem', marginBottom: '0.5rem' }}>
                    {product.title}
                  </h2>
                  <p style={{ margin: '0 0 0.9rem', color: 'var(--ink-secondary)', fontSize: '0.93rem' }}>
                    {product.subtitle}
                  </p>
                  <p style={{ margin: '0 0 0.9rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
                    {product.editorialStory}
                  </p>
                  <ul className="highlight-list" style={{ marginBottom: '1rem' }}>
                    {product.highlights.map((h, i) => (
                      <li key={i} style={{ fontSize: '0.86rem' }}>
                        <span className="highlight-dot">0{i + 1}</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="verdict-pair" style={{ marginTop: 0 }}>
                    <div className="verdict-box best" style={{ padding: '0.9rem' }}>
                      <h4>Best For</h4>
                      <p style={{ fontSize: '0.82rem' }}>{product.bestFor}</p>
                    </div>
                    <div className="verdict-box skip" style={{ padding: '0.9rem' }}>
                      <h4>Skip If</h4>
                      <p style={{ fontSize: '0.82rem' }}>{product.skipIf}</p>
                    </div>
                  </div>
                </div>

                {/* Optional Override Editor (collapsed by default) */}
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setShowEditor((s) => !s)}
                  style={{ justifyContent: 'space-between', width: '100%', padding: '0.68rem 0.9rem' }}
                >
                  <span>Edit Generated Copy (Optional)</span>
                  {showEditor ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                {showEditor && (
                  <div className="form-grid" style={{ paddingTop: '0.4rem', borderTop: '1px solid var(--border-hairline)' }}>
                    <div className="field">
                      <label>Title</label>
                      <input type="text" value={product.title} onChange={(e) => updateField('title', e.target.value)} />
                    </div>
                    <div className="field">
                      <label>Subtitle</label>
                      <textarea value={product.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} />
                    </div>
                    <div className="field">
                      <label>Editorial Story</label>
                      <textarea value={product.editorialStory} onChange={(e) => updateField('editorialStory', e.target.value)} />
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: SHARE LINKS, OG PREVIEW, IG CARD & PUBLISH JSON */}
              <div style={{ display: 'grid', gap: '1.3rem' }}>
                <div className="studio-panel">
                  <div className="mono-label" style={{ color: 'var(--ink-muted)', marginBottom: '0.75rem' }}>
                    WhatsApp / Social Card Preview
                  </div>
                  <div className="og-preview-card">
                    <div className="og-preview-img">
                      <img src={resolveAsset(product.image)} alt={product.title} />
                    </div>
                    <div className="og-preview-body">
                      <div className="og-preview-domain">
                        {new URL(permanentUrl).hostname} · /p/{product.slug}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: '0.2rem' }}>
                        {product.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                        {product.subtitle}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="studio-panel" style={{ display: 'grid', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Sparkles size={15} color="#C84B31" />
                    <span className="mono-label" style={{ color: 'var(--accent-sage)' }}>
                      Ready to Share (Instant Vega Finds URL)
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input type="text" readOnly value={instantShareUrl} style={{ fontSize: '0.78rem' }} />
                    <button
                      type="button"
                      className="btn-dark"
                      style={{ paddingInline: '0.95rem', whiteSpace: 'nowrap' }}
                      onClick={() => copy('instant', instantShareUrl, 'Shareable Vega Finds link copied!')}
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
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ justifyContent: 'center', paddingBlock: '0.65rem' }}
                      onClick={() => downloadCard('story')}
                      disabled={Boolean(downloading)}
                    >
                      <Download size={14} />
                      <span>{downloading === 'story' ? 'Rendering...' : 'IG Story PNG'}</span>
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ justifyContent: 'center', paddingBlock: '0.65rem' }}
                      onClick={() => copy('ig', igCaption, 'Compliant Instagram caption copied!')}
                    >
                      <Copy size={14} />
                      <span>{copied === 'ig' ? 'Copied!' : 'Copy IG Caption'}</span>
                    </button>
                  </div>
                </div>

                <div className="studio-panel" style={{ display: 'grid', gap: '0.7rem' }}>
                  <div className="mono-label" style={{ color: 'var(--ink-primary)' }}>
                    Publish Permanently to GitHub Pages
                  </div>
                  <p style={{ margin: 0, fontSize: '0.79rem', color: 'var(--ink-secondary)' }}>
                    Copy this auto-generated entry into <code>src/data/products.json</code> and push to <code>main</code> — GitHub Actions creates <code>/p/{product.slug}/index.html</code> with native WhatsApp Open Graph tags.
                  </p>
                  <pre className="code-export">{jsonSnippet}</pre>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => copy('json', jsonSnippet, 'Auto-generated JSON copied!')}
                  >
                    {copied === 'json' ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied === 'json' ? 'Copied JSON' : 'Copy JSON Entry'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
