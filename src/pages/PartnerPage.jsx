import { Mail, MessageCircle } from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';

export default function PartnerPage() {
  return (
    <main>
      <section className="hero-spread">
        <div className="container">
          <div className="eyebrow-row">
            <span className="eyebrow-line" aria-hidden="true" />
            <span className="mono-label">Agency Media Kit</span>
          </div>
          <h1 className="display-title hero-headline" style={{ maxWidth: '17ch' }}>
            Partner with <em>Vega Finds.</em>
          </h1>
          <p className="hero-deck">
            Beyond Amazon Associates commissions, Vega Finds collaborates with South Indian FMCG brands, specialty coffee roasters, cold-pressed oil mills, and sustainable household makers for honest editorial features.
          </p>
        </div>
      </section>

      <section className="section-block" style={{ borderBottom: 'none' }}>
        <div className="container compare-grid">
          <div className="compare-card">
            <span className="mono-label" style={{ color: 'var(--accent-terracotta)' }}>Format 01</span>
            <h2 className="display-title" style={{ fontSize: '2rem' }}>Editorial Product Feature</h2>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
              A dedicated lookbook showcase page at <code>/p/your-product/</code> with custom studio imagery, honest “Best For / Skip If” commentary, and permanent WhatsApp/Instagram OG preview cards.
            </p>
          </div>
          <div className="compare-card">
            <span className="mono-label" style={{ color: 'var(--accent-sage)' }}>Format 02</span>
            <h2 className="display-title" style={{ fontSize: '2rem' }}>Monthly Maligai Inclusion</h2>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
              Featured placement inside our high-intent Tamil Nadu seasonal collections, festival restock guides, and opted-in WhatsApp community drops with transparent <code>#ad</code> disclosure.
            </p>
          </div>
          <div className="compare-card" style={{ gridColumn: '1 / -1', background: 'var(--bg-obsidian)', color: 'var(--ink-on-dark)', borderColor: 'var(--border-dark)' }}>
            <h3 className="display-title" style={{ fontSize: '2.2rem', margin: 0 }}>Start a collaboration conversation</h3>
            <p style={{ margin: 0, color: 'var(--ink-on-dark-muted)', maxWidth: '58ch', fontSize: '0.94rem' }}>
              All sponsored features are clearly disclosed per ASCI guidelines and Amazon Associates policy. We only feature products we genuinely believe fit everyday Tamil Nadu homes.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', marginTop: '0.5rem' }}>
              <a href={`mailto:${siteConfig.contactEmail}`} className="btn-primary">
                <Mail size={16} />
                <span>{siteConfig.contactEmail}</span>
              </a>
              <a href={siteConfig.whatsappChannelUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark">
                <MessageCircle size={16} />
                <span>Join Opt-In WhatsApp Channel</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
