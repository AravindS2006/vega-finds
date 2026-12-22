import { ArrowUpRight } from 'lucide-react';
import collections from '../data/collections.json';
import ProductCard from '../components/ProductCard.jsx';

export default function CollectionsPage({ products, savedSlugs, onToggleSave, navigate }) {
  const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
  const coffee = bySlug['south-indian-filter-coffee-chicory-edit'];
  const tea = bySlug['strong-assam-ctc-cardamom-morning-tea'];

  return (
    <main>
      <section className="hero-spread">
        <div className="container">
          <div className="eyebrow-row">
            <span className="eyebrow-line" aria-hidden="true" />
            <span className="mono-label">Curated Baskets &amp; Comparisons</span>
          </div>
          <h1 className="display-title hero-headline" style={{ maxWidth: '18ch' }}>
            Smarter monthly <em>maligai</em> bundles.
          </h1>
          <p className="hero-deck">
            Editorial gift guides and everyday Tamil Nadu household comparisons built to help families pick the right staple once—and reorder with confidence.
          </p>
        </div>
      </section>

      {collections.map((col) => {
        const items = col.productSlugs.map((slug) => bySlug[slug]).filter(Boolean);
        return (
          <section key={col.id} className="section-block">
            <div className="container">
              <div className="section-header">
                <div>
                  <span className="mono-label" style={{ color: 'var(--accent-terracotta)' }}>{col.issueTag}</span>
                  <h2 className="display-title section-title">{col.title}</h2>
                  <p style={{ color: 'var(--ink-secondary)', margin: '0.5rem 0 0', maxWidth: '60ch' }}>
                    {col.subtitle}
                  </p>
                </div>
              </div>

              <div className="editorial-grid">
                {items.map((product) => (
                  <ProductCard
                    key={`${col.id}-${product.slug}`}
                    product={product}
                    isSaved={savedSlugs.includes(product.slug)}
                    onToggleSave={onToggleSave}
                    onOpenProduct={(slug) => navigate(`/p/${slug}`)}
                  />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Editorial Comparison Spread */}
      {coffee && tea && (
        <section className="section-block" style={{ background: 'var(--bg-ivory)', borderBottom: 'none' }}>
          <div className="container">
            <div className="eyebrow-row">
              <span className="eyebrow-line" aria-hidden="true" />
              <span className="mono-label">Side-by-Side Comparison</span>
            </div>
            <h2 className="display-title section-title" style={{ marginBottom: '2rem' }}>
              Morning <em>Filter Coffee</em> vs. Evening <em>Assam Chai</em>
            </h2>

            <div className="compare-grid">
              {[coffee, tea].map((item) => (
                <div key={item.slug} className="compare-card">
                  <div className="mono-label" style={{ color: 'var(--accent-sage)' }}>{item.valueTier}</div>
                  <h3 className="display-title" style={{ fontSize: '2rem' }}>{item.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>{item.bestFor}</p>
                  <div style={{ fontSize: '0.84rem', borderTop: '1px solid var(--border-hairline)', paddingTop: '0.85rem' }}>
                    <strong>Daily Ritual:</strong> {item.specNotes.ritual}
                  </div>
                  <a
                    href={item.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="btn-dark"
                    style={{ marginTop: '0.5rem' }}
                  >
                    Check Latest Price on Amazon.in <ArrowUpRight size={15} />
                  </a>
                  <span className="paid-link-note">(Paid link)</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
