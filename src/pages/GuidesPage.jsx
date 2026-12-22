import { ArrowUpRight } from 'lucide-react';
import guides from '../data/guides.json';
import { siteConfig } from '../data/siteConfig.js';

export default function GuidesPage({ products, navigate }) {
  const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));

  return (
    <main>
      <section className="hero-spread">
        <div className="container">
          <div className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>
            Original Research · Tamil Nadu Households
          </div>
          <h1 className="display-title hero-headline">
            Buying Guides &amp; <em>Side-by-Side</em> Comparisons
          </h1>
          <p className="hero-deck">
            Practical, no-fluff breakdowns written for South Indian kitchens, hard water, and humid weather — helping you choose the right pack once before clicking through to Amazon.in.
          </p>
        </div>
      </section>

      <section className="section-block" style={{ borderBottom: 'none' }}>
        <div className="container" style={{ display: 'grid', gap: '2.2rem' }}>
          {guides.map((guide) => (
            <article key={guide.id} className="flat-panel" id={guide.id} style={{ display: 'grid', gap: '1.15rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="eyebrow-mono" style={{ color: 'var(--brand-turmeric)' }}>{guide.tag}</span>
                <span className="eyebrow-mono" style={{ color: 'var(--ink-muted)' }}>{guide.readTime}</span>
              </div>

              <h2 className="display-title" style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)', color: 'var(--ink-primary)' }}>
                {guide.title}
              </h2>
              <p style={{ margin: 0, fontSize: '0.96rem', color: 'var(--ink-secondary)', maxWidth: '75ch' }}>
                {guide.intro}
              </p>

              {/* Comparison Table */}
              <div className="catalog-table-wrap">
                <table className="catalog-table">
                  <thead>
                    <tr>
                      <th>Option</th>
                      <th>Best For</th>
                      <th>Key Strength</th>
                      <th style={{ textAlign: 'right' }}>Guide &amp; Link</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guide.comparisonRows.map((row) => {
                      const prod = bySlug[row.slug];
                      return (
                        <tr key={row.option}>
                          <td style={{ fontWeight: 700, color: 'var(--brand-green)' }}>{row.option}</td>
                          <td>{row.bestFor}</td>
                          <td style={{ color: 'var(--ink-secondary)' }}>{row.strength}</td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            {prod ? (
                              <div style={{ display: 'inline-flex', gap: '0.45rem' }}>
                                <button
                                  type="button"
                                  className="icon-btn"
                                  style={{ padding: '0.32rem 0.65rem' }}
                                  onClick={() => navigate(`/p/${prod.slug}`)}
                                >
                                  Review
                                </button>
                                <a
                                  href={prod.affiliateUrl}
                                  target="_blank"
                                  rel="noopener sponsored"
                                  className="btn-primary"
                                  style={{ padding: '0.32rem 0.65rem', fontSize: '0.76rem' }}
                                >
                                  Amazon.in <ArrowUpRight size={13} />
                                </a>
                              </div>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ background: 'var(--bg-paper)', border: '1px solid var(--border-hairline)', padding: '1rem 1.15rem' }}>
                <div className="eyebrow-mono" style={{ color: 'var(--brand-green)', marginBottom: '0.5rem' }}>
                  Quick Buying Checklist
                </div>
                <ul className="highlight-list">
                  {guide.checklist.map((tip, i) => (
                    <li key={i} style={{ fontSize: '0.86rem' }}>
                      <span className="highlight-dot">0{i + 1}</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                {siteConfig.disclosureShort} Links labeled Amazon.in above are paid affiliate links.
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
