import { siteConfig } from '../data/siteConfig.js';

export default function LegalPage() {
  return (
    <main>
      <section className="hero-spread">
        <div className="container" style={{ maxWidth: '820px' }}>
          <div className="eyebrow-row">
            <span className="eyebrow-line" aria-hidden="true" />
            <span className="mono-label">Trust &amp; Policy</span>
          </div>
          <h1 className="display-title hero-headline" style={{ fontSize: 'clamp(2.4rem, 4.4vw, 3.8rem)' }}>
            Disclosures, Privacy &amp; <em>Editorial Standards.</em>
          </h1>
          <p className="hero-deck" style={{ marginBottom: 0 }}>
            Transparency keeps our readers confident and keeps {siteConfig.brandName} fully aligned with the Amazon Associates Operating Agreement and ASCI India guidelines.
          </p>
        </div>
      </section>

      <section className="section-block" style={{ borderBottom: 'none' }}>
        <div className="container" style={{ maxWidth: '820px', display: 'grid', gap: '2rem' }}>
          <article className="studio-panel">
            <h2 className="display-title" style={{ fontSize: '1.9rem', marginBottom: '0.75rem' }}>
              Amazon Associates Disclosure
            </h2>
            <p style={{ margin: '0 0 0.75rem', fontWeight: 600 }}>
              “{siteConfig.disclosureShort}”
            </p>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
              {siteConfig.disclosureFull}
            </p>
          </article>

          <article className="studio-panel">
            <h2 className="display-title" style={{ fontSize: '1.9rem', marginBottom: '0.75rem' }}>
              No Static Prices, No Cloaking, No Fake Ratings
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
              Product prices, stock status, and promotions on Amazon.in change constantly. Rather than displaying outdated static prices or scraped customer star ratings, every {siteConfig.brandName} showcase provides original editorial commentary and a direct, clearly labeled button linking straight to Amazon.in. We never use blind redirect pages or cookie-manipulation tools.
            </p>
          </article>

          <article className="studio-panel">
            <h2 className="display-title" style={{ fontSize: '1.9rem', marginBottom: '0.75rem' }}>
              Privacy Policy &amp; Local Storage
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
              {siteConfig.brandName} does not require user accounts, does not collect personal payment details, and does not sell visitor data. Your bookmarked “Saved Edit” items are stored strictly inside your browser&apos;s local storage on your own device. When you click an outbound link to Amazon.in, Amazon&apos;s own privacy notice governs your session.
            </p>
          </article>

          <article className="studio-panel">
            <h2 className="display-title" style={{ fontSize: '1.9rem', marginBottom: '0.75rem' }}>
              Trademark Notice
            </h2>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
              {siteConfig.brandName} is an independent editorial curation platform and is not sponsored by, endorsed by, or officially affiliated with Amazon.com, Inc., Amazon Seller Services Pvt. Ltd., or any third-party brand featured in our editorial notes.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
