import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Coffee,
  Droplets,
  PackageCheck,
  Search,
  ShieldCheck,
  Smile,
  Sparkles,
  Utensils,
  X
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import { resolveAsset } from '../utils/path.js';
import ProductCard from '../components/ProductCard.jsx';

const AISLE_ICONS = {
  brews: Coffee,
  bath: Droplets,
  laundry: PackageCheck,
  oral: Smile,
  pantry: Utensils
};

export default function HomePage({ products, savedSlugs, onToggleSave, navigate, onOpenSaved }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = activeCategory === 'all' || p.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        (p.packContext || '').toLowerCase().includes(q)
      );
    });
  }, [products, activeCategory, searchQuery]);

  const jumpToAisle = (catId) => {
    setActiveCategory(catId);
    const el = document.getElementById('the-edit-catalog');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main>
      {/* MODERN TAMIL NADU DEPARTMENTAL STOREFRONT HERO */}
      <section className="store-hero">
        <div className="container store-hero-grid">
          <div className="store-hero-copy">
            <div className="hero-region-tag">
              <ShieldCheck size={14} />
              <span>Tamil Nadu Monthly Maligai Edit · Curated for Amazon.in</span>
            </div>

            <h1 className="display-title store-hero-title">
              Your monthly groceries &amp; daily essentials, handpicked.
            </h1>

            <p className="store-hero-sub">
              Skip the supermarket guesswork. Honest reviews and clean shareable links for filter coffee, Assam tea, bath soaps, front-load detergents, toothpaste, and cold-pressed gingelly oil.
            </p>

            {/* Instant Store Search */}
            <div className="hero-search-bar" role="search">
              <Search size={18} className="hero-search-icon" aria-hidden="true" />
              <input
                type="search"
                id="hero-store-search"
                placeholder="Search filter coffee, soap, detergent, toothpaste, oil..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeCategory !== 'all' && e.target.value.trim()) {
                    setActiveCategory('all');
                  }
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="hero-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
              <button
                type="button"
                className="btn-primary hero-search-btn"
                onClick={() => {
                  document.getElementById('the-edit-catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Find
              </button>
            </div>

            {/* Department Aisle Shortcuts */}
            <div className="hero-aisle-chips" aria-label="Quick department aisles">
              {siteConfig.categories
                .filter((c) => c.id !== 'all')
                .map((cat) => {
                  const Icon = AISLE_ICONS[cat.id] || PackageCheck;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className="aisle-chip"
                      onClick={() => jumpToAisle(cat.id)}
                    >
                      <Icon size={14} />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Appetizing 2x2 Visual Pantry Showcase */}
          <div className="hero-mosaic" aria-label="Featured Tamil Nadu pantry essentials">
            <button
              type="button"
              className="mosaic-tile"
              onClick={() => navigate('/p/south-indian-filter-coffee-chicory-edit')}
            >
              <img src={resolveAsset('images/filter-coffee.jpg')} alt="South Indian Filter Coffee" />
              <span className="mosaic-label">Filter Coffee</span>
            </button>
            <button
              type="button"
              className="mosaic-tile"
              onClick={() => navigate('/p/wood-pressed-gingelly-sesame-oil-staple')}
            >
              <img src={resolveAsset('images/gingelly-oil.jpg')} alt="Cold-Pressed Gingelly Oil" />
              <span className="mosaic-label">Gingelly Oil</span>
            </button>
            <button
              type="button"
              className="mosaic-tile"
              onClick={() => navigate('/p/cold-processed-herbal-sandalwood-bath-bars')}
            >
              <img src={resolveAsset('images/herbal-soaps.jpg')} alt="Herbal Bath Soaps" />
              <span className="mosaic-label">Bath Soaps</span>
            </button>
            <button
              type="button"
              className="mosaic-tile"
              onClick={() => navigate('/p/front-load-liquid-laundry-detergent-edit')}
            >
              <img src={resolveAsset('images/laundry-detergent.jpg')} alt="Front-Load Liquid Detergent" />
              <span className="mosaic-label">Laundry Care</span>
            </button>
          </div>
        </div>
      </section>

      {/* TRUST & MONTHLY CHECKLIST STRIP */}
      <section className="trust-ribbon">
        <div className="container trust-ribbon-grid">
          <div className="trust-item">
            <strong>Tamil Nadu Fit</strong>
            <span>Picked for humid weather, hard water &amp; daily kitchens</span>
          </div>
          <div className="trust-item">
            <strong>Live Amazon.in Prices</strong>
            <span>Zero outdated numbers — always fresh on Amazon</span>
          </div>
          <div className="trust-item">
            <strong>WhatsApp List Share</strong>
            <span>Save monthly items &amp; share to family in 1 tap</span>
          </div>
          <button type="button" className="trust-cta-btn" onClick={onOpenSaved}>
            <span>Open My List ({savedSlugs.length})</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* DEPARTMENTAL AISLE CATALOG */}
      <section className="section-block" id="the-edit-catalog">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="store-section-kicker">Monthly Departmental Store Picks</span>
              <h2 className="display-title section-title">
                Everyday staples families reorder every month.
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

          {filtered.length === 0 ? (
            <div className="empty-search-box">
              <p>No essentials matched &ldquo;{searchQuery}&rdquo; in this aisle.</p>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
              >
                Show All Finds
              </button>
            </div>
          ) : (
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
          )}
        </div>
      </section>

      {/* CREATOR LINK STUDIO CALLOUT */}
      <section className="dark-band">
        <div className="container manifesto-grid">
          <div>
            <span className="store-section-kicker" style={{ color: '#F59E0B' }}>
              For Shop Owners &amp; Curators
            </span>
            <h2 className="display-title" style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.3rem)', margin: '0.6rem 0 1rem' }}>
              Paste one Amazon link. Get a full product page &amp; WhatsApp card.
            </h2>
            <p style={{ color: 'var(--ink-on-dark-muted)', maxWidth: '50ch', margin: '0 0 1.6rem', fontSize: '0.96rem' }}>
              Our built-in <strong>Link Studio</strong> writes the review, highlights, Best For / Skip If verdict, compliant disclosures, and downloadable Instagram Story graphic automatically — ready to share under your own <strong>Vega Finds</strong> link.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
              <button type="button" className="btn-primary" onClick={() => navigate('/studio')}>
                <Sparkles size={16} />
                <span>Open Link Studio</span>
              </button>
              <button type="button" className="btn-ghost-dark" onClick={() => navigate('/collections')}>
                Browse Monthly Bundles
              </button>
            </div>
          </div>

          <ul className="pillar-list">
            <li className="pillar-item">
              <span className="pillar-num">01</span>
              <div>
                <h3>One-Paste Auto Writing</h3>
                <p>Drop any Amazon.in link — Vega Finds detects the product name, pack size, category, and ASIN automatically.</p>
              </div>
            </li>
            <li className="pillar-item">
              <span className="pillar-num">02</span>
              <div>
                <h3>Built for WhatsApp &amp; Instagram</h3>
                <p>Clean branded URLs, pre-formatted family pitches, rich Open Graph preview cards, and 1-tap Story PNG exports.</p>
              </div>
            </li>
            <li className="pillar-item">
              <span className="pillar-num">03</span>
              <div>
                <h3>Amazon Associates Compliant</h3>
                <p>Live store ID <code>{siteConfig.associateTag}</code>, clear paid-link disclosures, zero cloaking, and zero fake ratings.</p>
              </div>
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
