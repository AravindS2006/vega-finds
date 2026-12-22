import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  MessageCircle,
  Share2,
  ShieldCheck
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import { resolveAsset } from '../utils/path.js';
import { buildWhatsAppCaption, buildWhatsAppShareUrl } from '../utils/amazonCompliance.js';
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
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    document.body.classList.add('has-sticky-bar');
    return () => document.body.classList.remove('has-sticky-bar');
  }, []);

  if (!product) {
    return (
      <main className="container" style={{ paddingBlock: '4.5rem', textAlign: 'center', maxWidth: '560px' }}>
        <h1 className="display-title" style={{ fontSize: '2.2rem', marginBottom: '0.6rem' }}>
          Product link not found
        </h1>
        <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.5rem' }}>
          This link may be incomplete or copied incorrectly. Ask the sender for a fresh link or browse our curated Tamil Nadu essentials.
        </p>
        <div style={{ display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn-dark" onClick={() => navigate('/')}>
            Browse Vega Finds
          </button>
          <button type="button" className="btn-outline" onClick={() => navigate('/studio')}>
            Make a New Link
          </button>
        </div>
      </main>
    );
  }

  const shareUrl = product.isDraftPreview
    ? window.location.href
    : buildPermanentProductUrl(product.slug);

  // CLEAN, FAST, AMAZON-COMPLIANT REFERRAL PAGE for #/go?... links shared via WhatsApp
  if (product.isReferralPage) {
    const waHref = buildWhatsAppShareUrl(buildWhatsAppCaption(product, shareUrl));
    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      } catch {
        // ignore clipboard denial
      }
    };

    return (
      <main>
        <section style={{ paddingBlock: 'clamp(1.6rem, 4vw, 3rem)', borderBottom: '1px solid var(--border-hairline)' }}>
          <div className="container" style={{ maxWidth: '640px' }}>
            <div className="flat-panel" style={{ padding: 'clamp(1.3rem, 3.5vw, 2.2rem)', display: 'grid', gap: '1.15rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>
                  {product.issueTag}
                </span>
                <span className="status-chip live">{product.categoryLabel}</span>
              </div>

              <h1 className="display-title" style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', color: 'var(--ink-primary)' }}>
                {product.title}
              </h1>

              <p style={{ margin: 0, fontSize: '0.96rem', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                {product.subtitle}
              </p>

              <a
                href={product.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="btn-primary"
                id="referral-open-amazon-btn"
                style={{ width: '100%', padding: '1rem 1.25rem', fontSize: '1rem' }}
                onClick={() => trackEvent('outbound_click', product.slug, 'referral_cta')}
              >
                <span>Open Product on Amazon.in</span>
                <ArrowUpRight size={19} />
              </a>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.76rem' }}>
                <span className="paid-link-note">(Paid link · Opens Amazon.in directly)</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--brand-green)', fontWeight: 600 }}>
                  <ShieldCheck size={14} /> Verified Amazon Link
                </span>
              </div>

              <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--ink-muted)', padding: '0.75rem 0.9rem', background: 'var(--bg-paper)', border: '1px solid var(--border-hairline)', lineHeight: 1.5 }}>
                <strong>Disclosure:</strong> {siteConfig.disclosureShort} Prices, discounts, stock availability, and customer ratings are live on Amazon.in.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <button type="button" className="btn-outline" onClick={handleCopy} style={{ padding: '0.68rem' }}>
                  {copiedLink ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copiedLink ? 'Copied Link' : 'Copy Link'}</span>
                </button>
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="icon-btn" style={{ justifyContent: 'center', padding: '0.68rem', color: 'var(--brand-green)' }}>
                  <MessageCircle size={15} />
                  <span>Forward on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="section-block" style={{ borderBottom: 'none' }}>
            <div className="container">
              <div className="section-header" style={{ marginBottom: '1.25rem' }}>
                <div>
                  <div className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>Also Curated on Vega Finds</div>
                  <h2 className="display-title" style={{ fontSize: '1.7rem', marginTop: '0.2rem' }}>
                    Popular Tamil Nadu Essentials
                  </h2>
                </div>
                <button type="button" className="btn-outline" onClick={() => navigate('/')}>
                  View All
                </button>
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
      </main>
    );
  }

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
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: 'var(--brand-green)' }}>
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
          <div className="flat-panel">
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

          <div className="flat-panel">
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
