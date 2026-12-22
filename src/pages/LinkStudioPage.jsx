import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FolderKanban,
  KeyRound,
  MessageCircle,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UploadCloud,
  Wand2
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import {
  buildInstagramCaption,
  buildWhatsAppCaption,
  buildWhatsAppShareUrl
} from '../utils/amazonCompliance.js';
import { autoGenerateProductFromLink } from '../utils/autoProductWriter.js';
import { buildPermanentProductUrl, encodeDraftToShareUrl } from '../utils/shareLinkCodec.js';
import { generateSocialCardDataUrl } from '../utils/canvasCardGenerator.js';
import { resolveAsset } from '../utils/path.js';
import { getAnalyticsSummary, resetAnalytics, trackEvent } from '../utils/analytics.js';
import { getGitHubToken, setGitHubToken } from '../utils/storage.js';
import { publishProductsToGitHub } from '../utils/githubPublisher.js';

const DEMO_LINKS = [
  {
    label: 'Filter Coffee',
    url: 'https://www.amazon.in/Cothas-Speciality-Blend-Filter-Coffee-500g/dp/B0EXAMPLE1?tag=vegafinds-21'
  },
  {
    label: 'Dishwash Liquid',
    url: 'https://www.amazon.in/Lemon-Dishwash-Liquid-Refill-Pack-1L/dp/B0EXAMPLE2?tag=vegafinds-21'
  },
  {
    label: 'Virgin Coconut Oil',
    url: 'https://www.amazon.in/Cold-Pressed-Virgin-Coconut-Oil-1L/dp/B0EXAMPLE3?tag=vegafinds-21'
  },
  {
    label: 'Ponni Rice 5kg',
    url: 'https://www.amazon.in/Aged-Ponni-Boiled-Rice-5kg/dp/B0EXAMPLE4?tag=vegafinds-21'
  },
  {
    label: 'Sandalwood Soaps',
    url: 'https://www.amazon.in/Sandalwood-Vetiver-Bath-Soap-Pack-of-4/dp/B0EXAMPLE5?tag=vegafinds-21'
  }
];

export default function LinkStudioPage({
  products,
  onAddProduct,
  onDeleteProduct,
  onResetCatalog,
  onOpenProduct,
  onNotify
}) {
  const [tab, setTab] = useState('add');
  const [rawUrl, setRawUrl] = useState('');
  const [generated, setGenerated] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [copied, setCopied] = useState('');
  const [downloading, setDownloading] = useState('');
  const [catalogFilter, setCatalogFilter] = useState('');
  const [ghToken, setGhToken] = useState(() => getGitHubToken());
  const [publishing, setPublishing] = useState(false);
  const [publishResult, setPublishResult] = useState(null);
  const [analytics, setAnalytics] = useState(() => getAnalyticsSummary());

  const refreshAnalytics = () => setAnalytics(getAnalyticsSummary());

  const runAutoGenerate = async (urlToProcess) => {
    const target = (urlToProcess ?? rawUrl).trim();
    if (!target) {
      onNotify?.('Paste an Amazon.in product link first.');
      return;
    }
    setGenerating(true);
    setPublishResult(null);
    try {
      const result = await autoGenerateProductFromLink(target);
      setGenerated(result);
      onNotify?.(`Auto-built "${result.product.title}" — ready to add & share!`);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedUrl = params.get('url') || params.get('text') || '';
    const urlMatch = sharedUrl.match(/https?:\/\/[^\s]+/);
    if (urlMatch) {
      setRawUrl(urlMatch[0]);
      runAutoGenerate(urlMatch[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const product = generated?.product || null;
  const validation = generated?.validation || null;

  const originBase =
    typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}`
      : siteConfig.siteUrl;

  const permanentUrl = useMemo(
    () => (product ? buildPermanentProductUrl(product.slug, originBase) : ''),
    [product, originBase]
  );

  const instantShareUrl = useMemo(
    () => (product ? encodeDraftToShareUrl(product, originBase) : ''),
    [product, originBase]
  );

  const isInCatalog = product ? products.some((p) => p.slug === product.slug) : false;
  const localNewCount = products.filter((p) => p.isLocal).length;

  const updateField = (field, value) => {
    setGenerated((prev) =>
      prev ? { ...prev, product: { ...prev.product, [field]: value } } : prev
    );
  };

  const copy = async (key, text, message, slugForTrack) => {
    try {
      await navigator.clipboard.writeText(text);
      if (slugForTrack) trackEvent('copy', slugForTrack, key);
      refreshAnalytics();
      setCopied(key);
      onNotify?.(message);
      setTimeout(() => setCopied(''), 1800);
    } catch {
      onNotify?.('Copy blocked — please select and copy manually.');
    }
  };

  const downloadCard = async (item, format) => {
    setDownloading(`${item.slug}-${format}`);
    try {
      const dataUrl = await generateSocialCardDataUrl(item, format);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `vega-finds-${item.slug}-${format}.png`;
      a.click();
      trackEvent('card_download', item.slug, format);
      refreshAnalytics();
      onNotify?.(`Downloaded ${format === 'story' ? 'IG Story (9:16)' : 'IG Post (1:1)'} PNG!`);
    } finally {
      setDownloading('');
    }
  };

  const handleAddLive = () => {
    if (!product) return;
    if (!validation?.valid) {
      onNotify?.('Fix the invalid Amazon URL before adding to your catalog.');
      return;
    }
    onAddProduct({ ...product, isLocal: true });
    onNotify?.(`Added "${product.title}" live to Vega Finds!`);
  };

  const handlePublishGitHub = async (itemsToPublish, msg) => {
    if (!ghToken.trim()) {
      setTab('analytics');
      onNotify?.('Add your GitHub Personal Access Token once to enable 1-click live publishing.');
      return;
    }
    setPublishing(true);
    setPublishResult(null);
    try {
      const res = await publishProductsToGitHub(itemsToPublish, ghToken, msg);
      setPublishResult(res);
      onNotify?.(`Published ${res.totalCount} products live! GitHub Pages rebuilds in ~45s.`);
    } catch (err) {
      setPublishResult({ error: err.message });
      onNotify?.(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveToken = () => {
    setGitHubToken(ghToken);
    onNotify?.(ghToken.trim() ? 'GitHub token saved locally in this browser.' : 'GitHub token cleared.');
  };

  const filteredCatalog = useMemo(() => {
    const q = catalogFilter.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
    );
  }, [products, catalogFilter]);

  return (
    <main>
      <section className="studio-header-band">
        <div className="container">
          <div className="studio-head-row">
            <div>
              <div className="eyebrow-mono">Agency Command Desk · Store ID: {siteConfig.associateTag}</div>
              <h1 className="display-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', marginTop: '0.25rem' }}>
                Vega Finds Link Studio
              </h1>
            </div>
            <div className="studio-stat-chips">
              <span><strong>{products.length}</strong> Products</span>
              <span><strong>{localNewCount}</strong> Local Drafts</span>
              <span><strong>{analytics.totals.outboundClicks}</strong> Amazon Clicks</span>
              <span><strong>{analytics.totals.shares}</strong> Shares</span>
            </div>
          </div>

          <div className="studio-tabs" role="tablist" aria-label="Studio workspace tabs">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'add'}
              className={`studio-tab-btn ${tab === 'add' ? 'active' : ''}`}
              onClick={() => setTab('add')}
            >
              <PlusCircle size={15} />
              <span>Add from Link</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'catalog'}
              className={`studio-tab-btn ${tab === 'catalog' ? 'active' : ''}`}
              onClick={() => setTab('catalog')}
            >
              <FolderKanban size={15} />
              <span>Catalog Manager ({products.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'analytics'}
              className={`studio-tab-btn ${tab === 'analytics' ? 'active' : ''}`}
              onClick={() => {
                refreshAnalytics();
                setTab('analytics');
              }}
            >
              <BarChart3 size={15} />
              <span>Analytics &amp; Setup</span>
            </button>
          </div>
        </div>
      </section>

      <section className="section-block" style={{ borderBottom: 'none', paddingTop: '1.8rem' }}>
        <div className="container">
          {/* TAB 1: ADD FROM LINK */}
          {tab === 'add' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div className="flat-panel" style={{ display: 'grid', gap: '0.9rem' }}>
                <label htmlFor="studio-affiliate-url" className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>
                  Paste Amazon.in Affiliate Link (Auto-Generates Instantly)
                </label>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                  <input
                    id="studio-affiliate-url"
                    type="url"
                    className="studio-input-lg"
                    placeholder="https://www.amazon.in/Product-Name-500g/dp/B0EXAMPLE?tag=vegafinds-21"
                    value={rawUrl}
                    onChange={(e) => setRawUrl(e.target.value)}
                    onPaste={(e) => {
                      const pasted = (e.clipboardData.getData('text') || '').trim();
                      if (pasted) {
                        e.preventDefault();
                        setRawUrl(pasted);
                        if (/^https?:\/\//i.test(pasted)) {
                          runAutoGenerate(pasted);
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    id="studio-autogenerate-btn"
                    className="btn-primary"
                    onClick={() => runAutoGenerate()}
                    disabled={generating}
                  >
                    <Wand2 size={16} />
                    <span>{generating ? 'Building...' : 'Build Showcase'}</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                  <span className="eyebrow-mono" style={{ fontSize: '0.64rem', color: 'var(--ink-muted)' }}>Quick Demo:</span>
                  {DEMO_LINKS.map((demo) => (
                    <button
                      key={demo.label}
                      type="button"
                      className="filter-pill"
                      style={{ padding: '0.28rem 0.68rem', fontSize: '0.74rem' }}
                      onClick={() => {
                        setRawUrl(demo.url);
                        runAutoGenerate(demo.url);
                      }}
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>
              </div>

              {product && (
                <div className="studio-layout">
                  {/* LEFT: LIVE EDITORIAL DOCUMENT */}
                  <div className="flat-panel" style={{ display: 'grid', gap: '1rem' }}>
                    <div className={`status-box ${!validation.valid ? 'error' : validation.status === 'verified' ? 'verified' : 'warning'}`}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                        {!validation.valid ? <ShieldAlert size={16} /> : validation.status === 'verified' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                        <span>{validation.message}</span>
                      </div>
                      {product.asin && (
                        <div className="mono-label" style={{ fontSize: '0.63rem' }}>
                          ASIN: {product.asin} · Aisle: {product.categoryLabel} · {product.packContext}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '1rem', alignItems: 'start' }}>
                      <img
                        src={resolveAsset(product.image)}
                        alt={product.title}
                        style={{ width: '110px', height: '84px', objectFit: 'cover', border: '1px solid var(--border-hairline)', borderRadius: '4px' }}
                      />
                      <div>
                        <div className="mono-label" style={{ color: 'var(--brand-turmeric)', fontSize: '0.64rem' }}>{product.valueTier}</div>
                        <h2 className="display-title" style={{ fontSize: '1.55rem', margin: '0.15rem 0 0.3rem' }}>{product.title}</h2>
                        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>{product.subtitle}</p>
                      </div>
                    </div>

                    <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.58 }}>{product.editorialStory}</p>

                    <ul className="highlight-list">
                      {product.highlights.map((h, i) => (
                        <li key={i} style={{ fontSize: '0.84rem' }}>
                          <span className="highlight-dot">0{i + 1}</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="verdict-pair" style={{ marginTop: 0 }}>
                      <div className="verdict-box best" style={{ padding: '0.85rem' }}>
                        <h4>Best For</h4>
                        <p style={{ fontSize: '0.8rem' }}>{product.bestFor}</p>
                      </div>
                      <div className="verdict-box skip" style={{ padding: '0.85rem' }}>
                        <h4>Skip If</h4>
                        <p style={{ fontSize: '0.8rem' }}>{product.skipIf}</p>
                      </div>
                    </div>

                    {/* REAL WORKING ACTION BUTTONS */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-hairline)' }}>
                      <button
                        type="button"
                        className="btn-dark"
                        onClick={handleAddLive}
                      >
                        <Check size={15} />
                        <span>{isInCatalog ? 'Update on Website' : 'Add Live to Website'}</span>
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        disabled={publishing}
                        onClick={() => {
                          const nextList = isInCatalog
                            ? products.map((p) => (p.slug === product.slug ? product : p))
                            : [product, ...products];
                          onAddProduct({ ...product, isLocal: true });
                          handlePublishGitHub(nextList, `feat(product): add ${product.title}`);
                        }}
                      >
                        <UploadCloud size={15} />
                        <span>{publishing ? 'Publishing...' : 'Publish to GitHub'}</span>
                      </button>
                    </div>

                    {publishResult && (
                      <div className={`status-box ${publishResult.error ? 'error' : 'verified'}`}>
                        {publishResult.error ? (
                          <span>{publishResult.error}</span>
                        ) : (
                          <span>
                            Published commit <code>{publishResult.commitSha}</code> ({publishResult.totalCount} items). GitHub Pages will generate <code>/p/{product.slug}/</code> in ~45 seconds.{' '}
                            <a href={publishResult.commitUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', fontWeight: 600 }}>View commit</a>
                          </span>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      className="icon-btn"
                      style={{ justifyContent: 'space-between', width: '100%' }}
                      onClick={() => setShowEditor((s) => !s)}
                    >
                      <span>Edit Auto-Written Copy (Optional)</span>
                      {showEditor ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>

                    {showEditor && (
                      <div className="form-grid" style={{ paddingTop: '0.4rem' }}>
                        <div className="field">
                          <label>Product Title</label>
                          <input type="text" value={product.title} onChange={(e) => updateField('title', e.target.value)} />
                        </div>
                        <div className="field">
                          <label>Subtitle</label>
                          <textarea value={product.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} />
                        </div>
                        <div className="field">
                          <label>Editorial Story</label>
                          <textarea value={product.editorialStory} onChange={(e) => updateField('editorialStory', e.target.value)} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT: CLEAN SHAREABLE LINK & SOCIAL ASSETS */}
                  <div style={{ display: 'grid', gap: '1.2rem' }}>
                    <div className="flat-panel">
                      <div className="eyebrow-mono" style={{ color: 'var(--ink-muted)', marginBottom: '0.65rem' }}>
                        WhatsApp Link Preview Card
                      </div>
                      <div className="og-preview-card">
                        <div className="og-preview-img">
                          <img src={resolveAsset(product.image)} alt={product.title} />
                        </div>
                        <div className="og-preview-body">
                          <div className="og-preview-domain">{new URL(permanentUrl).hostname} · /p/{product.slug}</div>
                          <div style={{ fontWeight: 700, fontSize: '0.94rem', marginBottom: '0.15rem' }}>{product.title}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>{product.subtitle}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flat-panel" style={{ display: 'grid', gap: '0.8rem' }}>
                      <div className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>
                        Clean Shareable Website Link (Use This on WhatsApp &amp; IG)
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input type="text" readOnly value={permanentUrl} style={{ fontSize: '0.8rem' }} />
                        <button
                          type="button"
                          className="btn-dark"
                          style={{ paddingInline: '0.95rem', whiteSpace: 'nowrap' }}
                          onClick={() => copy('perm', permanentUrl, 'Clean Vega Finds link copied!', product.slug)}
                        >
                          {copied === 'perm' ? <Check size={14} /> : <Copy size={14} />}
                          <span>{copied === 'perm' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                        <a
                          href={buildWhatsAppShareUrl(buildWhatsAppCaption(product, isInCatalog && !product.isLocal ? permanentUrl : instantShareUrl))}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                          onClick={() => trackEvent('share', product.slug, 'whatsapp')}
                          style={{ paddingBlock: '0.68rem', fontSize: '0.82rem' }}
                        >
                          <MessageCircle size={15} />
                          <span>WhatsApp Pitch</span>
                        </a>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => copy('ig', buildInstagramCaption(product, permanentUrl), 'Instagram caption copied!', product.slug)}
                          style={{ paddingBlock: '0.68rem', fontSize: '0.82rem' }}
                        >
                          <Copy size={14} />
                          <span>{copied === 'ig' ? 'Copied' : 'IG Caption'}</span>
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ justifyContent: 'center' }}
                          onClick={() => downloadCard(product, 'story')}
                          disabled={Boolean(downloading)}
                        >
                          <Download size={14} />
                          <span>IG Story (9:16)</span>
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ justifyContent: 'center' }}
                          onClick={() => downloadCard(product, 'post')}
                          disabled={Boolean(downloading)}
                        >
                          <Download size={14} />
                          <span>IG Post (1:1)</span>
                        </button>
                      </div>

                      {isInCatalog && (
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ justifyContent: 'center', width: '100%' }}
                          onClick={() => onOpenProduct(product.slug)}
                        >
                          <ExternalLink size={14} />
                          <span>Open Live Product Page</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CATALOG MANAGER */}
          {tab === 'catalog' && (
            <div style={{ display: 'grid', gap: '1.2rem' }}>
              <div className="flat-panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'space-between', alignItems: 'center' }}>
                <input
                  type="search"
                  placeholder="Filter catalog by name or aisle..."
                  value={catalogFilter}
                  onChange={(e) => setCatalogFilter(e.target.value)}
                  style={{ flex: '1 1 260px', padding: '0.62rem 0.85rem', border: '1px solid var(--border-hairline)', borderRadius: '4px', background: 'var(--bg-paper)' }}
                />
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={publishing}
                    onClick={() => handlePublishGitHub(products, `chore(catalog): sync ${products.length} products`)}
                  >
                    <UploadCloud size={15} />
                    <span>{publishing ? 'Syncing...' : `Sync All to GitHub (${products.length})`}</span>
                  </button>
                  <button type="button" className="icon-btn" onClick={onResetCatalog}>
                    <RefreshCw size={14} />
                    <span>Reset Local</span>
                  </button>
                </div>
              </div>

              {publishResult && (
                <div className={`status-box ${publishResult.error ? 'error' : 'verified'}`}>
                  {publishResult.error ? publishResult.error : `Synced ${publishResult.totalCount} items to GitHub (${publishResult.commitSha}).`}
                </div>
              )}

              <div className="catalog-table-wrap">
                <table className="catalog-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Aisle</th>
                      <th>Pack</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCatalog.map((item) => {
                      const itemUrl = buildPermanentProductUrl(item.slug, originBase);
                      return (
                        <tr key={item.slug}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                              <img src={resolveAsset(item.image)} alt="" style={{ width: 44, height: 34, objectFit: 'cover', borderRadius: 3 }} />
                              <div>
                                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.title}</div>
                                <div className="mono-label" style={{ fontSize: '0.6rem', color: 'var(--ink-muted)' }}>/p/{item.slug}</div>
                              </div>
                            </div>
                          </td>
                          <td>{item.categoryLabel}</td>
                          <td style={{ color: 'var(--ink-secondary)', fontSize: '0.82rem' }}>{item.packContext}</td>
                          <td>
                            <span className={`status-chip ${item.isLocal ? 'draft' : 'live'}`}>
                              {item.isLocal ? 'Local Draft' : 'Published'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                              <button type="button" className="icon-btn" style={{ padding: '0.35rem 0.55rem' }} onClick={() => copy(item.slug, itemUrl, 'Link copied!', item.slug)} title="Copy clean URL">
                                <Copy size={13} />
                              </button>
                              <button type="button" className="icon-btn" style={{ padding: '0.35rem 0.55rem' }} onClick={() => onOpenProduct(item.slug)} title="Open page">
                                <ExternalLink size={13} />
                              </button>
                              <button type="button" className="icon-btn" style={{ padding: '0.35rem 0.55rem', color: 'var(--accent-terracotta)' }} onClick={() => onDeleteProduct(item.slug)} title="Delete product">
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ANALYTICS & SETUP */}
          {tab === 'analytics' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <div className="analytics-kpi-grid">
                <div className="kpi-card">
                  <span>Amazon Outbound Clicks</span>
                  <strong>{analytics.totals.outboundClicks}</strong>
                </div>
                <div className="kpi-card">
                  <span>WhatsApp / Native Shares</span>
                  <strong>{analytics.totals.shares}</strong>
                </div>
                <div className="kpi-card">
                  <span>Clean Link Copies</span>
                  <strong>{analytics.totals.copies}</strong>
                </div>
                <div className="kpi-card">
                  <span>IG Story Downloads</span>
                  <strong>{analytics.totals.cardDownloads}</strong>
                </div>
              </div>

              <div className="studio-layout">
                {/* 1-Click GitHub Auto-Publish Setup */}
                <div className="flat-panel" style={{ display: 'grid', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <KeyRound size={18} />
                    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>1-Click GitHub Auto-Publish</h3>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
                    Save a fine-grained GitHub Personal Access Token (scope: <strong>Contents: Read &amp; Write</strong> on <code>{siteConfig.githubRepo}</code>). Stored <strong>only inside this browser</strong> — never sent anywhere except <code>api.github.com</code>.
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="password"
                      placeholder="github_pat_..."
                      value={ghToken}
                      onChange={(e) => setGhToken(e.target.value)}
                      style={{ flex: 1, padding: '0.65rem 0.85rem', border: '1px solid var(--border-hairline)', borderRadius: '4px', background: 'var(--bg-paper)' }}
                    />
                    <button type="button" className="btn-dark" onClick={handleSaveToken}>Save</button>
                  </div>
                </div>

                {/* Compliance & PA-API 5.0 Status */}
                <div className="flat-panel" style={{ display: 'grid', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ShieldCheck size={18} color="#173F2D" />
                    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>Compliance &amp; API Status</h3>
                  </div>
                  <div style={{ fontSize: '0.85rem', display: 'grid', gap: '0.45rem', color: 'var(--ink-secondary)' }}>
                    <div>✓ Live Store ID: <strong style={{ color: 'var(--brand-green)' }}>{siteConfig.associateTag}</strong></div>
                    <div>✓ Mandatory Associate disclosure active site-wide &amp; in captions</div>
                    <div>✓ Anti-cloaking verified — clean editorial showcase before Amazon.in</div>
                    <div>○ Official Amazon PA-API 5.0: {siteConfig.paApiEndpoint ? 'Connected' : 'Ready to connect after 3 qualifying sales (workers/amazon-paapi-worker.js)'}</div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 'fit-content', marginTop: '0.25rem' }}
                    onClick={() => {
                      resetAnalytics();
                      refreshAnalytics();
                      onNotify?.('Local analytics reset.');
                    }}
                  >
                    Reset Local Analytics
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
