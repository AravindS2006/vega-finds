import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { resolveAsset, withBasePath } from '../utils/path.js';
import { trackEvent } from '../utils/analytics.js';

export default function ProductCard({ product, isSaved, onToggleSave, onOpenProduct }) {
  const productHref = withBasePath(`/p/${product.slug}/`);

  return (
    <article className="retail-card">
      <div className="retail-media">
        <a
          href={productHref}
          onClick={(e) => {
            e.preventDefault();
            onOpenProduct(product.slug);
          }}
          aria-label={`View details for ${product.title}`}
        >
          <img src={resolveAsset(product.image)} alt={product.title} loading="lazy" />
        </a>
        {product.isLocal && <span className="retail-local-tag">NEW</span>}
        <button
          type="button"
          className={`retail-list-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => onToggleSave(product.slug)}
          aria-label={isSaved ? 'Remove from monthly list' : 'Add to monthly list'}
        >
          {isSaved ? <Check size={13} /> : <Plus size={13} />}
          <span>{isSaved ? 'Saved' : 'List'}</span>
        </button>
      </div>

      <div className="retail-body">
        <div className="retail-meta-line">
          <span>{product.categoryLabel}</span>
          <span>{product.restockCycle || 'Monthly'}</span>
        </div>

        <h3 className="retail-title">
          <a
            href={productHref}
            onClick={(e) => {
              e.preventDefault();
              onOpenProduct(product.slug);
            }}
          >
            {product.title}
          </a>
        </h3>

        <div className="retail-pack">{product.packContext} · {product.valueTier}</div>
        <p className="retail-desc">{product.subtitle}</p>

        <div className="retail-actions">
          <a
            href={product.affiliateUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="btn-primary retail-cta"
            onClick={() => trackEvent('outbound_click', product.slug, 'card')}
          >
            <span>Check Price</span>
            <ArrowUpRight size={14} />
          </a>
          <a
            href={productHref}
            className="retail-details-link"
            onClick={(e) => {
              e.preventDefault();
              onOpenProduct(product.slug);
            }}
          >
            Review →
          </a>
        </div>
        <div className="retail-paid-note">Paid link · Amazon.in</div>
      </div>
    </article>
  );
}
