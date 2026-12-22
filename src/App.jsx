import { useEffect, useMemo, useState } from 'react';
import productsData from './data/products.json';
import { getSavedSlugs, setSavedSlugs } from './utils/storage.js';
import { stripBasePath, withBasePath } from './utils/path.js';
import { decodeDraftFromParam } from './utils/shareLinkCodec.js';
import EditorialHeader from './components/EditorialHeader.jsx';
import EditorialFooter from './components/EditorialFooter.jsx';
import SavedDrawer from './components/SavedDrawer.jsx';
import ShareModal from './components/ShareModal.jsx';
import PwaUpdateToast from './components/PwaUpdateToast.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CollectionsPage from './pages/CollectionsPage.jsx';
import LinkStudioPage from './pages/LinkStudioPage.jsx';
import PartnerPage from './pages/PartnerPage.jsx';
import LegalPage from './pages/LegalPage.jsx';

function readRoute() {
  const hash = window.location.hash;
  if (hash && hash.startsWith('#/')) {
    return hash.slice(1).split('?')[0] || '/';
  }
  return stripBasePath(window.location.pathname).replace(/\/+$/, '') || '/';
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [savedSlugs, setSavedSlugsState] = useState(() => getSavedSlugs());
  const [savedOpen, setSavedOpen] = useState(false);
  const [shareState, setShareState] = useState({ open: false, product: null, shareUrl: '' });
  const [toast, setToast] = useState('');

  useEffect(() => {
    const onPop = () => setRoute(readRoute());
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, []);

  const navigate = (path) => {
    const target = withBasePath(path);
    window.history.pushState({}, '', target);
    setRoute(path === '/' ? '/' : path.replace(/\/+$/, ''));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const toggleSave = (slug) => {
    setSavedSlugsState((prev) => {
      const exists = prev.includes(slug);
      const next = exists ? prev.filter((s) => s !== slug) : [...prev, slug];
      setSavedSlugs(next);
      notify(exists ? 'Removed from Saved Edit' : 'Added to Saved Edit');
      return next;
    });
  };

  const savedProducts = useMemo(
    () => productsData.filter((p) => savedSlugs.includes(p.slug)),
    [savedSlugs]
  );

  // Decode Mode A instant preview link when on /preview?d=...
  const draftPreview = useMemo(() => {
    if (!route.startsWith('/preview')) return null;
    const params = new URLSearchParams(window.location.search);
    return decodeDraftFromParam(params.get('d'));
  }, [route]);

  let content;
  if (route.startsWith('/p/')) {
    const slug = route.replace('/p/', '').replace(/\/+$/, '');
    const product = productsData.find((p) => p.slug === slug);
    const related = productsData.filter((p) => p.slug !== slug);
    content = (
      <ProductDetailPage
        product={product}
        relatedProducts={related}
        isSaved={product ? savedSlugs.includes(product.slug) : false}
        onToggleSave={toggleSave}
        onOpenShare={(prod, url) => setShareState({ open: true, product: prod, shareUrl: url })}
        navigate={navigate}
      />
    );
  } else if (route.startsWith('/preview')) {
    content = (
      <ProductDetailPage
        product={draftPreview}
        relatedProducts={productsData.slice(0, 3)}
        isSaved={false}
        onToggleSave={toggleSave}
        onOpenShare={(prod, url) => setShareState({ open: true, product: prod, shareUrl: url })}
        navigate={navigate}
      />
    );
  } else if (route.startsWith('/collections')) {
    content = (
      <CollectionsPage
        products={productsData}
        savedSlugs={savedSlugs}
        onToggleSave={toggleSave}
        navigate={navigate}
      />
    );
  } else if (route.startsWith('/studio')) {
    content = <LinkStudioPage onNotify={notify} />;
  } else if (route.startsWith('/partner')) {
    content = <PartnerPage />;
  } else if (route.startsWith('/legal')) {
    content = <LegalPage />;
  } else {
    content = (
      <HomePage
        products={productsData}
        savedSlugs={savedSlugs}
        onToggleSave={toggleSave}
        navigate={navigate}
        onOpenSaved={() => setSavedOpen(true)}
      />
    );
  }

  return (
    <>
      <EditorialHeader
        currentPath={route}
        navigate={navigate}
        savedCount={savedSlugs.length}
        onOpenSaved={() => setSavedOpen(true)}
      />

      {content}

      <EditorialFooter navigate={navigate} />

      <MobileBottomNav
        currentPath={route}
        savedCount={savedSlugs.length}
        navigate={navigate}
        onOpenSaved={() => setSavedOpen(true)}
      />

      <SavedDrawer
        open={savedOpen}
        products={savedProducts}
        onClose={() => setSavedOpen(false)}
        onRemove={toggleSave}
        onOpenProduct={(slug) => navigate(`/p/${slug}`)}
      />

      <ShareModal
        open={shareState.open}
        product={shareState.product}
        shareUrl={shareState.shareUrl}
        onClose={() => setShareState({ open: false, product: null, shareUrl: '' })}
        onNotify={notify}
      />

      <PwaUpdateToast />

      {toast && (
        <div className="toast-notice" role="status">
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
