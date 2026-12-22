import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Bookmark, Share2, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import { resolveAsset } from '../utils/path.js';
import { buildPermanentProductUrl } from '../utils/shareLinkCodec.js';
import { trackEvent } from '../utils/analytics.js';
import ProductCard from '../components/ProductCard.jsx';

export default function ProductDetailPage({
  product,
  relatedProducts = [],
  isSaved,
  onToggleSave,
  onOpenShare,
  navigate
}) {
  const [activeTab, setActiveTab] = useState('build');

  useEffect(() => {
    document.body.classList.add('has-sticky-bar');
    return () => document.body.classList.remove('has-sticky-bar');
  }, []);

  if (!product) {
    return (
      <main className="container" style={{ paddingBlock: '5rem', textAlign: 'center' }}>
        <h1 className="display-title" style={{ fontSize: '2.8rem' }}>Edit not found</h1>
        <p style={{ color: 'var(--ink-secondary)' }}>This curated showcase may have moved or been updated.</p>
        <button type="button" className="btn-dark" onClick={() => navigate('/')}>Back to Vega Finds</button>
      </main>
    );
  }

  const shareUrl = product.isDraftPreview
    ? window.location.href
    : buildPermanentProductUrl(product.slug);

  const specTabs = [
    { key: 'build', label: 'Pack & Build' },
    { key: 'ritual', label: 'Daily Ritual' },
    { key: 'verdict', label: 'Final Verdict' }
  ];

  return (
    <main>
      <section className="detail-hero">
        <div className="container">
          <button type="button" className="back-link" onClick={() => navigate('/')}>
            <ArrowLeft size={15} />
            <span>Back to All Finds</span>
          </button>

          {product.isDraftPreview && (
            <div className="status-box warning" style={{ marginBottom: '1.5rem' }}>
              <strong>Live Share Preview:</strong> This editorial showcase was opened from a zero-deploy Vega Finds link generated in Link Studio.
            </div>
          )}

          <div className="detail-grid">
            <div>
              <div className="detail-image-frame">
                <img src={resolveAsset(product.image)} alt={product.title} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.85rem', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                <span className="mono-label" style={{ fontSize: '0.66rem' }}>{product.regionFocus}</span>
                <span>{product.packContext}</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <span className="mono-label" style={{ color: 'var(--accent-terracotta)' }}>{product.issueTag}</span>
                <span className="tier-tag">· {product.valueTier}</span>
              </div>

              <h1 className="display-title detail-title">{product.title}</h1>
              <p className="detail-sub">{product.subtitle}</p>

              <ul className="highlight-list">
                {(product.highlights || []).map((item, idx) => (
                  <li key={idx}>
                    <span className="highlight-dot">0{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="detail-cta-panel">
                <a
                  href={product.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="btn-primary"
                  id="product-amazon-cta"
                  style={{ width: '100%' }}
                  onClick={() => trackEvent('outbound_click', product.slug, 'detail_cta')}
                >
                  <span>Check Latest Price on Amazon.in</span>
                  <ArrowUpRight size={17} />
                </a>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span className="paid-link-note">(Paid Link · Opens Amazon.in)</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: 'var(--accent-sage)' }}>
                    <ShieldCheck size={13} /> Compliance Verified
                  </span>
                </div>

                <div className="detail-actions-row">
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ flex: 1 }}
                    onClick={() => onOpenShare(product, shareUrl)}
                    id="product-share-btn"
                  >
                    <Share2 size={15} />
                    <span>Share Link &amp; Card</span>
                  </button>
                  {!product.isDraftPreview && (
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onToggleSave(product.slug)}
                      style={{ paddingInline: '1rem' }}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark product'}
                    >
                      <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                  )}
                </div>

                <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--ink-muted)', lineHeight: 1.45 }}>
                  {siteConfig.disclosureShort} Prices and stock availability are dynamic and shown exclusively on Amazon.in.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Story, Verdict Matrix & Craft Scores */}
      <section className="container verdict-section">
        <div>
          <div className="eyebrow-row">
            <span className="eyebrow-line" aria-hidden="true" />
            <span className="mono-label">Editorial Notes</span>
          </div>
          <h2 className="display-title" style={{ fontSize: 'clamp(1.9rem, 3vw, 2.7rem)', margin: '0.6rem 0 1rem' }}>
            Why it earned a place in the <em>monthly basket.</em>
          </h2>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.98rem', margin: '0 0 1rem' }}>
            {product.editorialStory}
          </p>
          <p style={{ color: 'var(--ink-primary)', fontSize: '0.95rem', margin: 0, fontWeight: 500 }}>
            {product.whyItMadeTheEdit}
          </p>

          <div className="verdict-pair">
            <div className="verdict-box best">
              <h4>Best For</h4>
              <p>{product.bestFor}</p>
            </div>
            <div className="verdict-box skip">
              <h4>Skip If</h4>
              <p>{product.skipIf}</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '2rem', alignContent: 'start' }}>
          {/* Interactive Spec Lens Tabs */}
          <div style={{ background: 'var(--bg-ivory)', border: '1px solid var(--border-hairline)', borderRadius: '4px', padding: '1.35rem' }}>
            <div className="spec-tabs" role="tablist">
              {specTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  className={`spec-tab ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              {product.specNotes?.[activeTab] || product.whyItMadeTheEdit}
            </p>
          </div>

          {/* Transparent Original Editorial Craft Scores */}
          <div style={{ background: 'var(--bg-ivory)', border: '1px solid var(--border-hairline)', borderRadius: '4px', padding: '1.35rem' }}>
            <div className="mono-label" style={{ color: 'var(--ink-muted)' }}>
              Vega Finds Editorial Score (Independent Assessment)
            </div>
            <div className="score-bar-group">
              {(product.craftScores || []).map((item) => (
                <div key={item.label}>
                  <div className="score-row-head">
                    <span>{item.label}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>{item.score}/100</span>
                  </div>
                  <div className="score-track">
                    <div className="score-fill" style={{ width: `${item.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p style={{ margin: '0.9rem 0 0', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              Original editorial criteria — not Amazon customer star ratings.
            </p>
          </div>
        </div>
      </section>

      {/* Related Editorial Finds */}
      {relatedProducts.length > 0 && (
        <section className="section-block" style={{ borderBottom: 'none' }}>
          <div className="container">
            <div className="section-header" style={{ marginBottom: '1.8rem' }}>
              <div>
                <div className="mono-label" style={{ color: 'var(--ink-muted)' }}>Continue Reading</div>
                <h2 className="display-title" style={{ fontSize: '2.2rem', marginTop: '0.35rem' }}>
                  More from the <em>pantry shelf.</em>
                </h2>
              </div>
            </div>
            <div className="editorial-grid">
              {relatedProducts.slice(0, 3).map((item) => (
                <ProductCard
                  key={item.slug}
                  product={item}
                  isSaved={false}
                  onToggleSave={onToggleSave}
                  onOpenProduct={(slug) => navigate(`/p/${slug}`)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sticky Mobile Conversion Bar */}
      <div className="sticky-buy-bar">
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {product.title}
          </div>
          <div className="paid-link-note" style={{ fontSize: '0.62rem' }}>Paid link · Amazon.in</div>
        </div>
        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="btn-primary"
          style={{ padding: '0.65rem 1rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
        >
          Check Price <ArrowUpRight size={14} />
        </a>
      </div>
    </main>
  );
}
