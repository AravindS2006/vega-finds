import { ArrowUpRight, Bookmark, Check, Plus, RefreshCw } from 'lucide-react';
import { resolveAsset, withBasePath } from '../utils/path.js';

export default function ProductCard({ product, isSaved, onToggleSave, onOpenProduct }) {
  const productHref = withBasePath(`/p/${product.slug}/`);

  return (
    <article className="store-card">
      <div className="store-card-media">
        <a
          href={productHref}
          onClick={(e) => {
            e.preventDefault();
            onOpenProduct(product.slug);
          }}
          aria-label={`View details for ${product.title}`}
        >
          <img
            src={resolveAsset(product.image)}
            alt={product.title}
            loading="lazy"
          />
        </a>
        <span className="store-tier-badge">{product.valueTier}</span>
        <button
          type="button"
          className={`list-toggle-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => onToggleSave(product.slug)}
          aria-label={isSaved ? 'Remove from monthly list' : 'Add to monthly list'}
          title={isSaved ? 'In your monthly list' : 'Add to monthly list'}
        >
          {isSaved ? <Check size={14} /> : <Plus size={14} />}
          <span>{isSaved ? 'In List' : 'Add'}</span>
        </button>
      </div>

      <div className="store-card-body">
        <div className="store-card-meta">
          <span className="store-aisle-pill">{product.categoryLabel}</span>
          <span className="store-restock-note">
            <RefreshCw size={11} /> Monthly Restock
          </span>
        </div>

        <h3 className="store-card-title">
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

        <p className="store-card-pack">{product.packContext}</p>
        <p className="store-card-desc">{product.subtitle}</p>

        <div className="store-card-actions">
          <a
            href={product.affiliateUrl}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="btn-primary store-buy-btn"
          >
            <span>Check Price</span>
            <ArrowUpRight size={15} />
          </a>
          <a
            href={productHref}
            className="btn-outline store-guide-btn"
            onClick={(e) => {
              e.preventDefault();
              onOpenProduct(product.slug);
            }}
          >
            <Bookmark size={14} style={{ display: 'none' }} />
            <span>Why Pick</span>
          </a>
        </div>
        <div className="store-paid-note">Paid link · Opens Amazon.in</div>
      </div>
    </article>
  );
}
