import { useEffect, useMemo, useState } from 'react';
import baseProducts from './data/products.json';
import {
  getCustomProducts,
  getDeletedSlugs,
  getSavedSlugs,
  mergeCatalog,
  setCustomProducts,
  setDeletedSlugs,
  setProductOverrides,
  setSavedSlugs
} from './utils/storage.js';
import { stripBasePath, withBasePath } from './utils/path.js';
import { decodeDraftFromParam, decodeGoLink } from './utils/shareLinkCodec.js';
import { trackEvent } from './utils/analytics.js';
import EditorialHeader from './components/EditorialHeader.jsx';
import EditorialFooter from './components/EditorialFooter.jsx';
import SavedDrawer from './components/SavedDrawer.jsx';
import ShareModal from './components/ShareModal.jsx';
import PwaUpdateToast from './components/PwaUpdateToast.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CollectionsPage from './pages/CollectionsPage.jsx';
import GuidesPage from './pages/GuidesPage.jsx';
import LinkStudioPage from './pages/LinkStudioPage.jsx';
import PartnerPage from './pages/PartnerPage.jsx';
import LegalPage from './pages/LegalPage.jsx';

function readRoute() {
  const hash = window.location.hash;
  if (hash && (hash.startsWith('#/') || hash.startsWith('#go'))) {
    const cleaned = hash.slice(1).split('?')[0];
    return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  }
  return stripBasePath(window.location.pathname).replace(/\/+$/, '') || '/';
}

function readRouteQuery() {
  const hash = window.location.hash;
  if (hash && hash.includes('?')) {
    return hash.slice(hash.indexOf('?'));
  }
  return window.location.search || '';
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [routeQuery, setRouteQuery] = useState(readRouteQuery);
  const [catalog, setCatalog] = useState(() => mergeCatalog(baseProducts));
  const [savedSlugs, setSavedSlugsState] = useState(() => getSavedSlugs());
  const [savedOpen, setSavedOpen] = useState(false);
  const [shareState, setShareState] = useState({ open: false, product: null, shareUrl: '' });
  const [toast, setToast] = useState('');

  useEffect(() => {
    const onPop = () => {
      setRoute(readRoute());
      setRouteQuery(readRouteQuery());
    };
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
    setRouteQuery('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const refreshCatalog = () => setCatalog(mergeCatalog(baseProducts));

  const handleAddProduct = (newProduct) => {
    const existingCustom = getCustomProducts().filter((p) => p.slug !== newProduct.slug);
    setCustomProducts([{ ...newProduct, isLocal: true }, ...existingCustom]);
    setDeletedSlugs(getDeletedSlugs().filter((s) => s !== newProduct.slug));
    refreshCatalog();
  };

  const handleDeleteProduct = (slug) => {
    setCustomProducts(getCustomProducts().filter((p) => p.slug !== slug));
    const deleted = new Set(getDeletedSlugs());
    deleted.add(slug);
    setDeletedSlugs([...deleted]);
    refreshCatalog();
    notify('Removed product from live catalog.');
  };

  const handleResetCatalog = () => {
    setCustomProducts([]);
    setDeletedSlugs([]);
    setProductOverrides({});
    refreshCatalog();
    notify('Local changes reset.');
  };

  const toggleSave = (slug) => {
    setSavedSlugsState((prev) => {
      const exists = prev.includes(slug);
      const next = exists ? prev.filter((s) => s !== slug) : [...prev, slug];
      setSavedSlugs(next);
      notify(exists ? 'Removed from My Monthly List' : 'Added to My Monthly List');
      return next;
    });
  };

  const handleAddBundle = (slugs) => {
    setSavedSlugsState((prev) => {
      const next = [...new Set([...prev, ...slugs])];
      setSavedSlugs(next);
      notify(`Added ${slugs.length} monthly staples to your list!`);
      return next;
    });
    setSavedOpen(true);
  };

  const savedProducts = useMemo(
    () => catalog.filter((p) => savedSlugs.includes(p.slug)),
    [catalog, savedSlugs]
  );

  const goProduct = useMemo(() => {
    if (route === '/go') return decodeGoLink(routeQuery);
    if (route.startsWith('/preview')) {
      const params = new URLSearchParams(routeQuery);
      return decodeDraftFromParam(params.get('d'));
    }
    return null;
  }, [route, routeQuery]);

  useEffect(() => {
    if (route.startsWith('/p/')) {
      const slug = route.replace('/p/', '').replace(/\/+$/, '');
      if (slug) trackEvent('page_view', slug);
    }
  }, [route]);

  let content;
  if (route === '/go' || route.startsWith('/preview')) {
    content = (
      <ProductDetailPage
        product={goProduct}
        relatedProducts={catalog.slice(0, 3)}
        isSaved={false}
        onToggleSave={toggleSave}
        onOpenShare={(prod, url) => setShareState({ open: true, product: prod, shareUrl: url })}
        navigate={navigate}
      />
    );
  } else if (route.startsWith('/p/')) {
    const slug = route.replace('/p/', '').replace(/\/+$/, '');
    const product = catalog.find((p) => p.slug === slug);
    const related = catalog.filter((p) => p.slug !== slug);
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
  } else if (route.startsWith('/collections')) {
    content = (
      <CollectionsPage
        products={catalog}
        savedSlugs={savedSlugs}
        onToggleSave={toggleSave}
        navigate={navigate}
      />
    );
  } else if (route.startsWith('/guides')) {
    content = <GuidesPage products={catalog} navigate={navigate} />;
  } else if (route.startsWith('/studio')) {
    content = (
      <LinkStudioPage
        products={catalog}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetCatalog={handleResetCatalog}
        onOpenProduct={(slug) => navigate(`/p/${slug}`)}
        onNotify={notify}
      />
    );
  } else if (route.startsWith('/partner')) {
    content = <PartnerPage />;
  } else if (route.startsWith('/legal')) {
    content = <LegalPage />;
  } else {
    content = (
      <HomePage
        products={catalog}
        savedSlugs={savedSlugs}
        onToggleSave={toggleSave}
        onAddBundle={handleAddBundle}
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
