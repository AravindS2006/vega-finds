import { siteConfig } from '../data/siteConfig.js';

export default function EditorialFooter({ navigate }) {
  const go = (e, path) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="brand-mark" style={{ marginBottom: '0.9rem' }}>
              <span className="brand-wordmark" style={{ color: 'var(--ink-on-dark)' }}>
                {siteConfig.brandName}
              </span>
              <span className="brand-dot" aria-hidden="true" />
            </div>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-on-dark-muted)', maxWidth: '38ch' }}>
              {siteConfig.tagline}. Elevated editorial guides for the monthly maligai basket, morning brews, daily care, and thoughtful household essentials.
            </p>
          </div>

          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><a href="#/" onClick={(e) => go(e, '/')}>The Current Edit</a></li>
              <li><a href="#/collections" onClick={(e) => go(e, '/collections')}>Maligai Collections</a></li>
              <li><a href="#/studio" onClick={(e) => go(e, '/studio')}>Creator Link Studio</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Agency</h4>
            <ul>
              <li><a href="#/partner" onClick={(e) => go(e, '/partner')}>Brand Partnerships</a></li>
              <li><a href={siteConfig.whatsappChannelUrl} target="_blank" rel="noopener noreferrer">WhatsApp Channel (Opt-In)</a></li>
              <li><span style={{ color: 'var(--ink-on-dark-muted)' }}>{siteConfig.instagramHandle}</span></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Compliance</h4>
            <ul>
              <li><a href="#/legal" onClick={(e) => go(e, '/legal')}>Affiliate Disclosure</a></li>
              <li><a href="#/legal" onClick={(e) => go(e, '/legal')}>Editorial Standards</a></li>
              <li><a href="#/legal" onClick={(e) => go(e, '/legal')}>Privacy &amp; Terms</a></li>
            </ul>
          </div>
        </div>

        <p className="footer-disclosure">
          {siteConfig.disclosureFull}
        </p>
        <div
          style={{
            marginTop: '1.2rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.74rem',
            color: 'var(--ink-on-dark-muted)',
            fontFamily: 'var(--font-mono)'
          }}
        >
          <span>© {new Date().getFullYear()} {siteConfig.brandName} · Independent Curation</span>
          <span>{siteConfig.region}</span>
        </div>
      </div>
    </footer>
  );
}
