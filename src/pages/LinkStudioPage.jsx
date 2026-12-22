import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X
} from 'lucide-react';
import { siteConfig } from '../data/siteConfig.js';
import {
  buildWhatsAppCaption,
  buildWhatsAppShareUrl,
  extractFirstUrl,
  validateAffiliateUrl
} from '../utils/amazonCompliance.js';
import { extractProductNameFromUrl } from '../utils/autoProductWriter.js';
import { buildShortGoLink, cleanAmazonAffiliateUrl } from '../utils/shareLinkCodec.js';
import { getStudioHistory, setStudioHistory } from '../utils/storage.js';
import { trackEvent } from '../utils/analytics.js';

export default function LinkStudioPage({ onNotify }) {
  const [rawInput, setRawInput] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [copied, setCopied] = useState('');
  const [history, setHistory] = useState(() => getStudioHistory());

  // Support Android PWA Web Share Target prefill
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('url') || params.get('text') || '';
    const found = extractFirstUrl(shared);
    if (found && /^https?:\/\//i.test(found)) {
      setRawInput(found);
      const t = extractProductNameFromUrl(found);
      if (t) setCustomTitle(t);
    }
  }, []);

  const validation = useMemo(() => validateAffiliateUrl(rawInput), [rawInput]);
  const autoTitle = useMemo(() => extractProductNameFromUrl(extractFirstUrl(rawInput)), [rawInput]);
  const finalTitle = customTitle.trim() || autoTitle || 'Recommended Product on Amazon.in';

  const originBase =
    typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}`
      : siteConfig.siteUrl;

  const cleanedAmazonUrl = useMemo(
    () => (validation.valid ? cleanAmazonAffiliateUrl(rawInput, siteConfig.associateTag) : ''),
    [rawInput, validation.valid]
  );

  const shareableLink = useMemo(
    () => (validation.valid ? buildShortGoLink(rawInput, originBase, customTitle.trim()) : ''),
    [rawInput, validation.valid, originBase, customTitle]
  );

  const waCaption = shareableLink
    ? buildWhatsAppCaption({ title: finalTitle }, shareableLink)
    : '';

  const saveToHistory = (url, title, dest) => {
    if (!url) return;
    setHistory((prev) => {
      const next = [
        { url, title, dest, at: new Date().toISOString() },
        ...prev.filter((item) => item.url !== url)
      ].slice(0, 12);
      setStudioHistory(next);
      return next;
    });
  };

  const removeHistoryItem = (url) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.url !== url);
      setStudioHistory(next);
      return next;
    });
  };

  const copy = async (key, text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      trackEvent('copy', 'studio-link', key);
      if (key === 'link') {
        saveToHistory(shareableLink, finalTitle, cleanedAmazonUrl);
      }
      setCopied(key);
      onNotify?.(label);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      onNotify?.('Copy blocked — select the link and copy manually.');
    }
  };

  const handlePaste = (e) => {
    const pasted = (e.clipboardData.getData('text') || '').trim();
    if (!pasted) return;
    e.preventDefault();
    const extracted = extractFirstUrl(pasted);
    setRawInput(extracted);
    const detected = extractProductNameFromUrl(extracted);
    if (detected) setCustomTitle(detected);
    else setCustomTitle('');
  };

  return (
    <main>
      <section className="studio-header-band" style={{ paddingBottom: '1.4rem' }}>
        <div className="container" style={{ maxWidth: '760px' }}>
          <div className="eyebrow-mono" style={{ color: 'var(--brand-green)' }}>
            WhatsApp Affiliate Link Tool · Store ID: {siteConfig.associateTag}
          </div>
          <h1 className="display-title" style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.55rem)', marginTop: '0.25rem' }}>
            Paste Amazon Link → Copy Vega Finds Link
          </h1>
          <p style={{ margin: '0.45rem 0 0', color: 'var(--ink-secondary)', fontSize: '0.94rem' }}>
            No login. No GitHub token. No waiting. Paste any Amazon product link, copy your Vega Finds URL, and send it straight to WhatsApp.
          </p>
        </div>
      </section>

      <section className="section-block" style={{ borderBottom: 'none', paddingTop: '1.6rem' }}>
        <div className="container" style={{ maxWidth: '760px', display: 'grid', gap: '1.25rem' }}>
          {/* STEP 1: PASTE BOX */}
          <div className="flat-panel" style={{ display: 'grid', gap: '0.95rem' }}>
            <div className="field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label htmlFor="studio-affiliate-url" style={{ margin: 0 }}>
                  1. Paste Your Amazon Link
                </label>
                {rawInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setRawInput('');
                      setCustomTitle('');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      fontSize: '0.72rem',
                      color: 'var(--ink-muted)',
                      padding: 0
                    }}
                  >
                    <X size={13} /> Clear
                  </button>
                )}
              </div>
              <input
                id="studio-affiliate-url"
                type="text"
                inputMode="url"
                autoComplete="off"
                className="studio-input-lg"
                style={{ width: '100%' }}
                placeholder="Paste amazon.in/dp/... or amzn.to/... link here"
                value={rawInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setRawInput(val);
                  const detected = extractProductNameFromUrl(extractFirstUrl(val));
                  if (detected && !customTitle) setCustomTitle(detected);
                }}
                onPaste={handlePaste}
              />
            </div>

            <div className="field">
              <label htmlFor="studio-custom-title">
                2. Product Name (Optional — shown on the link page &amp; WhatsApp message)
              </label>
              <input
                id="studio-custom-title"
                type="text"
                placeholder={autoTitle || 'e.g. Bru Instant Coffee 200g'}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
              />
            </div>

            {rawInput.trim() && (
              <div
                className={`status-box ${
                  !validation.valid
                    ? 'error'
                    : validation.status === 'verified'
                      ? 'verified'
                      : 'warning'
                }`}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontWeight: 600 }}>
                  {!validation.valid ? (
                    <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : validation.status === 'verified' ? (
                    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{validation.message}</span>
                </div>
                {cleanedAmazonUrl && (
                  <div style={{ fontSize: '0.75rem', wordBreak: 'break-all' }}>
                    Amazon destination:{' '}
                    <a
                      href={cleanedAmazonUrl}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      style={{ textDecoration: 'underline', fontWeight: 500 }}
                    >
                      {cleanedAmazonUrl}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STEP 2: READY LINK */}
          {validation.valid && shareableLink && (
            <div
              className="flat-panel"
              style={{ display: 'grid', gap: '1rem', borderColor: 'var(--brand-green)', borderWidth: '2px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div className="eyebrow-mono" style={{ color: 'var(--brand-green)', fontWeight: 700 }}>
                  3. Ready — Copy &amp; Send This Link on WhatsApp
                </div>
                <span className="status-chip live">Works Instantly</span>
              </div>

              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <input
                  id="generated-share-url"
                  type="text"
                  readOnly
                  value={shareableLink}
                  onFocus={(e) => e.target.select()}
                  style={{
                    flex: '1 1 280px',
                    padding: '0.85rem 0.9rem',
                    border: '1px solid var(--brand-green)',
                    borderRadius: '2px',
                    background: 'var(--brand-green-soft)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    fontWeight: 500
                  }}
                />
                <button
                  type="button"
                  id="copy-generated-url-btn"
                  className="btn-dark"
                  onClick={() => copy('link', shareableLink, 'Vega Finds link copied! Paste it in WhatsApp.')}
                >
                  {copied === 'link' ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied === 'link' ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.6rem' }}>
                <a
                  href={buildWhatsAppShareUrl(waCaption)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  id="send-whatsapp-btn"
                  onClick={() => {
                    saveToHistory(shareableLink, finalTitle, cleanedAmazonUrl);
                    trackEvent('share', 'studio-link', 'whatsapp');
                  }}
                >
                  <MessageCircle size={16} />
                  <span>Send on WhatsApp</span>
                </a>
                <a
                  href={shareableLink}
                  id="test-generated-link-btn"
                  className="btn-outline"
                  onClick={() => saveToHistory(shareableLink, finalTitle, cleanedAmazonUrl)}
                >
                  <ExternalLink size={15} />
                  <span>Open &amp; Test Link</span>
                </a>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ justifyContent: 'center' }}
                  onClick={() => copy('wa-msg', waCaption, 'Full WhatsApp message + disclosure copied!')}
                >
                  <Copy size={14} />
                  <span>{copied === 'wa-msg' ? 'Copied!' : 'Copy Full Message'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--brand-green)', paddingTop: '0.2rem' }}>
                <ShieldCheck size={15} style={{ flexShrink: 0 }} />
                <span>
                  Amazon-safe: visitors see a clear <strong>Vega Finds</strong> referral page with required disclosure before tapping to Amazon.in — no hidden auto-redirects.
                </span>
              </div>
            </div>
          )}

          {/* RECENT LINKS (SAVED LOCALLY) */}
          {history.length > 0 && (
            <div className="flat-panel" style={{ display: 'grid', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }} className="eyebrow-mono">
                <Clock size={13} />
                <span>Recent Links (Saved on This Device)</span>
              </div>
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {history.map((item) => (
                  <div
                    key={item.url}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.6rem',
                      padding: '0.65rem 0.75rem',
                      background: 'var(--bg-paper)',
                      border: '1px solid var(--border-hairline)'
                    }}
                  >
                    <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.url}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ padding: '0.35rem 0.65rem' }}
                        onClick={() => copy(item.url, item.url, 'Copied!')}
                      >
                        {copied === item.url ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copied === item.url ? 'Copied' : 'Copy'}</span>
                      </button>
                      <a
                        href={buildWhatsAppShareUrl(buildWhatsAppCaption({ title: item.title }, item.url))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="icon-btn"
                        style={{ padding: '0.35rem 0.55rem', color: 'var(--brand-green)' }}
                        title="Send on WhatsApp"
                      >
                        <MessageCircle size={13} />
                      </a>
                      <a
                        href={item.dest}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="icon-btn"
                        style={{ padding: '0.35rem 0.55rem' }}
                        title="Open Amazon destination"
                      >
                        <ArrowUpRight size={13} />
                      </a>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ padding: '0.35rem 0.5rem', color: 'var(--ink-muted)' }}
                        onClick={() => removeHistoryItem(item.url)}
                        aria-label="Remove from recent links"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
