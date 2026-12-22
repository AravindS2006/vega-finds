import { useState } from 'react';
import { Check, Copy, Download, MessageCircle, Share2, X } from 'lucide-react';
import { buildInstagramCaption, buildWhatsAppCaption, buildWhatsAppShareUrl } from '../utils/amazonCompliance.js';
import { generateSocialCardDataUrl } from '../utils/canvasCardGenerator.js';
import { trackEvent } from '../utils/analytics.js';

export default function ShareModal({ open, product, shareUrl, onClose, onNotify }) {
  const [copiedKey, setCopiedKey] = useState('');
  const [downloading, setDownloading] = useState('');

  if (!open || !product) return null;

  const waCaption = buildWhatsAppCaption(product, shareUrl);
  const igCaption = buildInstagramCaption(product, shareUrl);
  const waHref = buildWhatsAppShareUrl(waCaption);
  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const copyText = async (key, text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      trackEvent('copy', product.slug, key);
      setCopiedKey(key);
      onNotify?.(label);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      onNotify?.('Copy blocked — please select and copy manually.');
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: `${product.title} — Vega Finds`,
        text: waCaption,
        url: shareUrl
      });
      trackEvent('share', product.slug, 'native');
    } catch {
      // User dismissed share sheet
    }
  };

  const handleDownloadCard = async (format) => {
    setDownloading(format);
    try {
      const dataUrl = await generateSocialCardDataUrl(product, format);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `vega-finds-${product.slug}-${format}.png`;
      a.click();
      trackEvent('card_download', product.slug, format);
      onNotify?.(`Downloaded ${format === 'story' ? '1080×1920 IG Story' : '1080×1080 Post'} card!`);
    } finally {
      setDownloading('');
    }
  };

  return (
    <div className="overlay-backdrop centered" onClick={onClose} role="dialog" aria-modal="true" aria-label="Share product showcase">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="mono-label" style={{ color: 'var(--brand-green)' }}>Share Branded Link</div>
            <h2 className="display-title" style={{ fontSize: '1.55rem', marginTop: '0.15rem' }}>
              {product.title}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close share modal">
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
          Send your clean <strong>Vega Finds</strong> link to WhatsApp or Instagram — never a raw Amazon URL. Disclosures are included automatically.
        </p>

        <div className="field">
          <label>Vega Finds Share URL</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" readOnly value={shareUrl} />
            <button
              type="button"
              className="btn-dark"
              onClick={() => copyText('url', shareUrl, 'Vega Finds link copied!')}
              style={{ paddingInline: '1rem', whiteSpace: 'nowrap' }}
            >
              {copiedKey === 'url' ? <Check size={15} /> : <Copy size={15} />}
              <span>{copiedKey === 'url' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: canNativeShare ? '1fr 1fr 1fr' : '1fr 1fr', gap: '0.6rem' }}>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            onClick={() => trackEvent('share', product.slug, 'whatsapp')}
            style={{ paddingInline: '0.75rem' }}
          >
            <MessageCircle size={15} />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            className="btn-outline"
            onClick={() => copyText('ig', igCaption, 'Instagram caption copied!')}
            style={{ paddingInline: '0.75rem' }}
          >
            {copiedKey === 'ig' ? <Check size={15} /> : <Copy size={15} />}
            <span>{copiedKey === 'ig' ? 'Copied' : 'IG Caption'}</span>
          </button>
          {canNativeShare && (
            <button
              type="button"
              className="btn-dark"
              onClick={handleNativeShare}
              style={{ paddingInline: '0.75rem' }}
            >
              <Share2 size={15} />
              <span>More</span>
            </button>
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: '0.9rem', display: 'grid', gap: '0.55rem' }}>
          <div className="mono-label" style={{ color: 'var(--ink-secondary)' }}>Download Instagram Graphics</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => handleDownloadCard('story')}
              disabled={Boolean(downloading)}
              style={{ justifyContent: 'center', paddingBlock: '0.68rem' }}
            >
              <Download size={14} />
              <span>{downloading === 'story' ? 'Rendering...' : 'Story PNG (9:16)'}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => handleDownloadCard('post')}
              disabled={Boolean(downloading)}
              style={{ justifyContent: 'center', paddingBlock: '0.68rem' }}
            >
              <Download size={14} />
              <span>{downloading === 'post' ? 'Rendering...' : 'Post PNG (1:1)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
