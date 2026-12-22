import { ArrowUpRight, Trash2, X } from 'lucide-react';
import { resolveAsset } from '../utils/path.js';

export default function SavedDrawer({ open, products, onClose, onRemove, onOpenProduct }) {
  if (!open) return null;

  return (
    <div className="overlay-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Saved finds drawer">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="mono-label" style={{ color: 'var(--ink-muted)' }}>Your Moodboard</div>
            <h2 className="display-title" style={{ fontSize: '1.9rem', marginTop: '0.2rem' }}>
              Saved Edit ({products.length})
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close saved drawer">
            <X size={16} />
          </button>
        </div>

        {products.length === 0 ? (
          <div style={{ paddingBlock: '2rem', color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
            No finds saved yet. Tap the bookmark icon on any product showcase to build your personal monthly maligai restock list—stored privately on your device with no sign-in required.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {products.map((item) => (
              <div
                key={item.slug}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '84px 1fr',
                  gap: '0.85rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid var(--border-hairline)',
                  alignItems: 'center'
                }}
              >
                <img
                  src={resolveAsset(item.image)}
                  alt={item.title}
                  style={{ width: '84px', height: '64px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--border-hairline)' }}
                />
                <div style={{ display: 'grid', gap: '0.25rem' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.25 }}>{item.title}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>{item.valueTier}</div>
                  <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.2rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProduct(item.slug);
                      }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.78rem', color: 'var(--accent-terracotta)', fontWeight: 500, padding: 0 }}
                    >
                      Open <ArrowUpRight size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.slug)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.78rem', color: 'var(--ink-muted)', padding: 0 }}
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
