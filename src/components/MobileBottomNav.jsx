import { Bookmark, Grid2x2, Home, Sparkles } from 'lucide-react';

export default function MobileBottomNav({ currentPath, savedCount, navigate, onOpenSaved }) {
  const isHome = currentPath === '/';
  const isCollections = currentPath.startsWith('/collections');
  const isStudio = currentPath.startsWith('/studio');

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile app navigation">
      <button
        type="button"
        className={`bottom-nav-item ${isHome ? 'active' : ''}`}
        onClick={() => navigate('/')}
      >
        <Home size={19} />
        <span>Home</span>
      </button>
      <button
        type="button"
        className={`bottom-nav-item ${isCollections ? 'active' : ''}`}
        onClick={() => navigate('/collections')}
      >
        <Grid2x2 size={19} />
        <span>Aisles</span>
      </button>
      <button
        type="button"
        className={`bottom-nav-item ${isStudio ? 'active' : ''}`}
        onClick={() => navigate('/studio')}
      >
        <Sparkles size={19} />
        <span>Make Link</span>
      </button>
      <button
        type="button"
        className="bottom-nav-item"
        onClick={onOpenSaved}
      >
        <div style={{ position: 'relative', display: 'inline-flex' }}>
          <Bookmark size={19} />
          {savedCount > 0 && <span className="bottom-nav-badge">{savedCount}</span>}
        </div>
        <span>My List</span>
      </button>
    </nav>
  );
}
