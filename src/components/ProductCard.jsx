import { ArrowUpRight, Bookmark } from 'lucide-react';
import { resolveAsset, withBasePath } from '../utils/path.js';

export default function ProductCard({ product, isSaved, onToggleSave, onOpenProduct }) {
  const productHref = withBasePath(`/p/${product.slug}/`);
  return (
    <article className="product-card">
      <div className="card-image-wrap">
        <a
          href={productHref}
          onClick={(e) => {
            e.preventDefault();
            onOpenProduct(product.slug);
          }}
          aria-label={`Read editorial showcase for ${product.title}`}
        >
          <img
            src={resolveAsset(product.image)}
            alt={product.title}
            loading="lazy"
          />
        </a>
        <button
          type="button"
          className={`bookmark-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => onToggleSave(product.slug)}
          aria-label={isSaved ? 'Remove from saved edit' : 'Save to personal edit'}
          title={isSaved ? 'Saved' : 'Save for later'}
        >
          <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-top-meta">
          <span className="mono-label" style={{ fontSize: '0.64rem' }}>{product.issueTag}</span>
          <span className="tier-tag">{product.valueTier}</span>
        </div>

        <h3 className="card-title">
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

        <p className="card-subtitle">{product.subtitle}</p>

        <div className="card-footer">
          <span className="mono-label" style={{ fontSize: '0.64rem', color: 'var(--ink-muted)' }}>
            {product.categoryLabel}
          </span>
          <a
            href={productHref}
            className="card-read-link"
            onClick={(e) => {
              e.preventDefault();
              onOpenProduct(product.slug);
            }}
          >
            <span>Read Edit</span>
            <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </article>
  );
}
