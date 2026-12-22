import { useState } from 'react';
import { Bookmark, Menu, Sparkles, X } from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import { withBasePath } from '../utils/path.js';

export default function EditorialHeader({ currentPath, navigate, savedCount, onOpenSaved }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'The Edit' },
    { path: '/collections', label: 'Collections' },
    { path: '/studio', label: 'Link Studio' },
    { path: '/partner', label: 'Partner' },
    { path: '/legal', label: 'Disclosures' }
  ];

  const handleNav = (e, path) => {
    e.preventDefault();
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <div className="disclosure-strip" role="note" aria-label="Affiliate disclosure">
        <strong>{siteConfig.disclosureShort}</strong> Curated independently for Tamil Nadu homes — no static prices, no cloaked links.
      </div>
      <header className="masthead">
        <div className="container masthead-inner">
          <a href={withBasePath('/')} className="brand-mark" onClick={(e) => handleNav(e, '/')} id="brand-logo-link">
            <span className="brand-wordmark">{siteConfig.brandName}</span>
            <span className="brand-dot" aria-hidden="true" />
          </a>

          <nav className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary">
            {navItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <a
                  key={item.path}
                  href={withBasePath(item.path)}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onClick={(e) => handleNav(e, item.path)}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => navigate('/studio')}
              id="header-studio-btn"
              title="Paste affiliate link & generate share card"
            >
              <Sparkles size={14} />
              <span>Studio</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onOpenSaved}
              id="header-saved-btn"
              aria-label={`Open saved items (${savedCount})`}
            >
              <Bookmark size={14} />
              <span className="saved-count">{savedCount}</span>
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              id="mobile-menu-toggle"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
