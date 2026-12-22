import { ArrowUpRight, MessageCircle, Trash2, X } from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import { buildWhatsAppShareUrl } from '../utils/amazonCompliance.js';
import { resolveAsset } from '../utils/path.js';
import { buildPermanentProductUrl } from '../utils/shareLinkCodec.js';

export default function SavedDrawer({ open, products, onClose, onRemove, onOpenProduct }) {
  if (!open) return null;

  const listText = [
    `*My Monthly Maligai List — ${siteConfig.brandName}*`,
    '',
    ...products.map(
      (p, i) => `${i + 1}. *${p.title}* (${p.categoryLabel})\n   ${buildPermanentProductUrl(p.slug)}`
    ),
    '',
    `_${siteConfig.asciSocialDisclosure}_`
  ].join('\n');

  return (
    <div className="overlay-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="My monthly maligai list">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="mono-label" style={{ color: 'var(--brand-green)' }}>Tamil Nadu Restock Planner</div>
            <h2 className="display-title" style={{ fontSize: '1.75rem', marginTop: '0.2rem' }}>
              My Monthly List ({products.length})
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close list drawer">
            <X size={16} />
          </button>
        </div>

        {products.length === 0 ? (
          <div style={{ paddingBlock: '2rem', color: 'var(--ink-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
            Your monthly maligai list is empty. Tap <strong>+ Add</strong> on any coffee, tea, soap, detergent, toothpaste, or oil card to build your family restock checklist and share it on WhatsApp.
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gap: '0.9rem', flex: 1 }}>
              {products.map((item) => (
                <div
                  key={item.slug}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '76px 1fr',
                    gap: '0.85rem',
                    paddingBottom: '0.9rem',
                    borderBottom: '1px solid var(--border-hairline)',
                    alignItems: 'center'
                  }}
                >
                  <img
                    src={resolveAsset(item.image)}
                    alt={item.title}
                    style={{ width: '76px', height: '64px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-hairline)' }}
                  />
                  <div style={{ display: 'grid', gap: '0.25rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.25 }}>{item.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>{item.packContext}</div>
                    <div style={{ display: 'flex', gap: '0.85rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
                      <a
                        href={item.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.76rem', color: 'var(--accent-terracotta)', fontWeight: 600 }}
                      >
                        Amazon.in <ArrowUpRight size={12} />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenProduct(item.slug);
                        }}
                        style={{ fontSize: '0.76rem', color: 'var(--brand-green)', fontWeight: 600, padding: 0 }}
                      >
                        Guide
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(item.slug)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.76rem', color: 'var(--ink-muted)', padding: 0 }}
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: '1rem', display: 'grid', gap: '0.6rem' }}>
              <a
                href={buildWhatsAppShareUrl(listText)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                style={{ width: '100%', background: '#1B4332' }}
              >
                <MessageCircle size={16} />
                <span>Share Monthly List on WhatsApp</span>
              </a>
              <p style={{ margin: 0, fontSize: '0.7rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
                {siteConfig.disclosureShort}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
