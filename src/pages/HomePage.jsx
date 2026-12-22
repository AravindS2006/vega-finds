import { useMemo, useState } from 'react';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import { resolveAsset } from '../utils/path.js';
import { getHouseholdSize, setHouseholdSize } from '../utils/storage.js';
import ProductCard from '../components/ProductCard.jsx';

const HOUSEHOLD_PROFILES = [
  { id: 'couple', label: 'Couple / Bachelor', hint: 'Compact packs for 1–2 people' },
  { id: 'family4', label: 'Family of 4', hint: 'Balanced monthly maligai restock' },
  { id: 'joint', label: 'Joint Family', hint: 'Smart bulk & refill sizes' }
];

export default function HomePage({ products, savedSlugs, onToggleSave, onAddBundle, navigate, onOpenSaved }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [household, setHousehold] = useState(() => getHouseholdSize());

  const changeHousehold = (id) => {
    setHousehold(id);
    setHouseholdSize(id);
  };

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

  const basketPicks = useMemo(() => {
    return products.filter((p) => !p.householdSizes || p.householdSizes.includes(household));
  }, [products, household]);

  return (
    <main>
      {/* DEPARTMENT LEDGER RAIL */}
      <div className="ledger-rail">
        <div className="container ledger-rail-inner">
          {siteConfig.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`ledger-tab ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => {
                setActiveCategory(cat.id);
                document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* ARCHITECTURAL SPLIT HERO */}
      <section className="flagship-hero">
        <div className="container flagship-hero-grid">
          <div className="flagship-copy">
            <div className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>
              Tamil Nadu Monthly Maligai · Store ID {siteConfig.associateTag}
            </div>
            <h1 className="display-title flagship-title">
              Better monthly groceries, chosen once.
            </h1>
            <p className="flagship-sub">
              Independent reviews of South Indian filter coffee, Assam tea, bath soaps, front-load detergents, oral care, cold-pressed oils, and Ponni rice — every link opens Amazon.in directly with zero guesswork.
            </p>

            <div className="flagship-search" role="search">
              <Search size={17} color="var(--ink-muted)" />
              <input
                type="search"
                id="hero-store-search"
                placeholder="Search coffee, tea, soap, detergent, dishwash, oil, rice..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeCategory !== 'all' && e.target.value.trim()) setActiveCategory('all');
                }}
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" style={{ color: 'var(--ink-muted)', padding: '0.25rem' }}>
                  <X size={15} />
                </button>
              )}
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '0.62rem 1.15rem' }}
                onClick={() => document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Search
              </button>
            </div>

            <div className="flagship-metrics">
              <div>
                <strong>{products.length}</strong>
                <span>Vetted Staples</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Live Amazon.in Prices</span>
              </div>
              <div>
                <button type="button" className="metric-link-btn" onClick={onOpenSaved}>
                  <strong>{savedSlugs.length}</strong>
                  <span>In My List →</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flagship-visual">
            <img
              src={resolveAsset('images/hero-pantry.jpg')}
              alt="Sunlit modern Tamil Nadu kitchen counter with brass filter coffee davara, stoneware jars, golden oil carafe, and soap bars"
            />
            <div className="flagship-caption">
              <span>COVER · MODERN TAMIL NADU PANTRY</span>
              <button type="button" onClick={() => navigate('/p/south-indian-filter-coffee-chicory-edit')}>
                Filter Coffee Edit →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE MONTHLY BASKET BUILDER */}
      <section className="basket-strip">
        <div className="container basket-strip-grid">
          <div>
            <div className="eyebrow-mono" style={{ color: 'var(--brand-turmeric)' }}>Interactive Planner</div>
            <h2 className="display-title" style={{ fontSize: '1.55rem', marginTop: '0.2rem' }}>
              Build your monthly maligai list in one tap
            </h2>
          </div>

          <div className="household-switcher" role="group" aria-label="Select household size">
            {HOUSEHOLD_PROFILES.map((hp) => (
              <button
                key={hp.id}
                type="button"
                className={`household-btn ${household === hp.id ? 'active' : ''}`}
                onClick={() => changeHousehold(hp.id)}
              >
                <strong>{hp.label}</strong>
                <span>{hp.hint}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-dark"
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => onAddBundle(basketPicks.map((p) => p.slug))}
          >
            <span>Add {basketPicks.length} Items to List</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* SHARP PRODUCT CATALOG GRID */}
      <section className="section-block" id="catalog-section">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '1.5rem' }}>
            <div>
              <div className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>
                {activeCategory === 'all' ? 'All Departmental Aisles' : siteConfig.categories.find((c) => c.id === activeCategory)?.label}
              </div>
              <h2 className="display-title section-title" style={{ marginTop: '0.2rem' }}>
                {filtered.length} everyday {filtered.length === 1 ? 'essential' : 'essentials'}
              </h2>
            </div>

            {searchQuery && (
              <button type="button" className="icon-btn" onClick={() => setSearchQuery('')}>
                Clear &ldquo;{searchQuery}&rdquo; <X size={13} />
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="empty-search-box">
              <p>No essentials matched &ldquo;{searchQuery}&rdquo;.</p>
              <button type="button" className="btn-outline" onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}>
                Show All {products.length} Finds
              </button>
            </div>
          ) : (
            <div className="retail-grid">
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

      {/* STUDIO CALLOUT BAR */}
      <section className="dark-band">
        <div className="container studio-banner-row">
          <div>
            <div className="eyebrow-mono" style={{ color: '#F59E0B' }}>Creator &amp; Agency Tool</div>
            <h2 className="display-title" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', marginTop: '0.25rem' }}>
              Paste any Amazon.in link — auto-write, publish &amp; share in seconds.
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn-primary" onClick={() => navigate('/studio')}>
              <Sparkles size={15} />
              <span>Open Link Studio</span>
            </button>
            <button type="button" className="btn-ghost-dark" onClick={() => navigate('/collections')}>
              Monthly Bundles
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
