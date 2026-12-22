import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import { resolveAsset } from '../utils/path.js';
import ProductCard from '../components/ProductCard.jsx';

export default function HomePage({ products, savedSlugs, onToggleSave, navigate }) {
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered =
    activeCategory === 'all'
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <main>
      {/* Editorial Magazine Cover Hero */}
      <section className="hero-spread">
        <div className="container">
          <div className="hero-meta-bar mono-label">
            <span>{siteConfig.issueNumber}</span>
            <span>{siteConfig.seasonLabel}</span>
            <span>{products.length} Curated Staples</span>
          </div>

          <div className="hero-grid">
            <div>
              <div className="eyebrow-row">
                <span className="eyebrow-line" aria-hidden="true" />
                <span className="mono-label">Editorial Pantry &amp; Daily Care</span>
              </div>

              <h1 className="display-title hero-headline">
                The monthly <em>maligai</em> list, thoughtfully edited.
              </h1>

              <p className="hero-deck">
                An independent digital magazine for Tamil Nadu homes. We test and write honest editorial showcases for filter coffee, Assam tea, botanical soaps, laundry care, oral essentials, and heritage kitchen staples—ready to share cleanly on WhatsApp and Instagram.
              </p>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    const el = document.getElementById('the-edit-catalog');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  id="hero-explore-btn"
                >
                  <span>Explore Issue 014</span>
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => navigate('/studio')}
                  id="hero-studio-btn"
                >
                  <Sparkles size={15} />
                  <span>Open Link Studio</span>
                </button>
              </div>
            </div>

            <div>
              <div className="hero-visual-frame">
                <img
                  src={resolveAsset('images/hero-pantry.jpg')}
                  alt="Sunlit modern Tamil Nadu kitchen counter with brass filter coffee davara, stoneware jars, golden gingelly oil, and bath soaps"
                />
              </div>
              <div className="hero-caption-strip">
                <span className="mono-label" style={{ fontSize: '0.65rem' }}>
                  Cover Story · Morning Light &amp; Brass Davara
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/p/south-indian-filter-coffee-chicory-edit')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-terracotta)', padding: 0 }}
                >
                  Read Coffee Edit <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Showcase Catalog with Category Filter */}
      <section className="section-block" id="the-edit-catalog">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="eyebrow-row">
                <span className="eyebrow-line" aria-hidden="true" />
                <span className="mono-label">Departmental Store Curation</span>
              </div>
              <h2 className="display-title section-title">
                Everyday staples worth <em>reordering.</em>
              </h2>
            </div>

            <div className="filter-bar" role="tablist" aria-label="Filter product categories">
              {siteConfig.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  className={`filter-pill ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="editorial-grid">
            {filtered.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                isSaved={savedSlugs.includes(product.slug)}
                onToggleSave={onToggleSave}
                onOpenProduct={(slug) => navigate(`/p/${slug}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Horizontal Runway Preview */}
      <section className="section-block" style={{ background: 'var(--bg-ivory)' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '1.6rem' }}>
            <div>
              <div className="eyebrow-row">
                <span className="eyebrow-line" aria-hidden="true" />
                <span className="mono-label">Swipe Runway</span>
              </div>
              <h2 className="display-title section-title">
                From the kitchen shelf <em>to the bath ledge.</em>
              </h2>
            </div>
            <button type="button" className="btn-outline" onClick={() => navigate('/collections')}>
              View Collections <ArrowRight size={15} />
            </button>
          </div>

          <div className="runway-scroll">
            {products.map((product) => (
              <ProductCard
                key={`runway-${product.slug}`}
                product={product}
                isSaved={savedSlugs.includes(product.slug)}
                onToggleSave={onToggleSave}
                onOpenProduct={(slug) => navigate(`/p/${slug}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Dark Agency Manifesto & Link Studio Callout */}
      <section className="dark-band">
        <div className="container manifesto-grid">
          <div>
            <div className="eyebrow-row">
              <span className="eyebrow-line" aria-hidden="true" />
              <span className="mono-label">Built For High-Trust Sharing</span>
            </div>
            <h2 className="display-title" style={{ fontSize: 'clamp(2.3rem, 4vw, 3.8rem)', margin: '0.8rem 0 1.1rem' }}>
              Never drop a raw <em>amzn.to</em> link again.
            </h2>
            <p style={{ color: 'var(--ink-on-dark-muted)', maxWidth: '48ch', margin: '0 0 1.8rem', fontSize: '0.96rem' }}>
              Use the built-in Link Studio to paste any Amazon.in affiliate URL, check policy compliance automatically, generate magazine-grade copy, and download a ready-to-post Instagram Story card—sending every reader to your own branded showcase first.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
              <button type="button" className="btn-primary" onClick={() => navigate('/studio')}>
                Launch Link Studio <ArrowRight size={16} />
              </button>
              <button type="button" className="btn-ghost-dark" onClick={() => navigate('/partner')}>
                Agency Partnerships
              </button>
            </div>
          </div>

          <ul className="pillar-list">
            <li className="pillar-item">
              <span className="pillar-num">01</span>
              <div>
                <h3>Editorial Trust Over Hard Selling</h3>
                <p>No fake star ratings or hardcoded prices—just honest “Best For / Skip If” writing that earns repeat family clicks.</p>
              </div>
            </li>
            <li className="pillar-item">
              <span className="pillar-num">02</span>
              <div>
                <h3>WhatsApp &amp; Instagram Rich Previews</h3>
                <p>Every published product ships with static Open Graph meta tags and compressed 1200×630 cards built for clean chat unfurls.</p>
              </div>
            </li>
            <li className="pillar-item">
              <span className="pillar-num">03</span>
              <div>
                <h3>100% Amazon Associates Compliant</h3>
                <p>Clear site-wide and link-level disclosures, zero blind redirects or cloaking, and original editorial studio imagery.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
