import { useState } from 'react';
import { Check, Copy, Download, MessageCircle, X } from 'lucide-react';
import { buildInstagramCaption, buildWhatsAppCaption, buildWhatsAppShareUrl } from '../utils/amazonCompliance.js';
import { generateSocialCardDataUrl } from '../utils/canvasCardGenerator.js';

export default function ShareModal({ open, product, shareUrl, onClose, onNotify }) {
  const [copiedKey, setCopiedKey] = useState('');
  const [downloading, setDownloading] = useState('');

  if (!open || !product) return null;

  const waCaption = buildWhatsAppCaption(product, shareUrl);
  const igCaption = buildInstagramCaption(product, shareUrl);
  const waHref = buildWhatsAppShareUrl(waCaption);

  const copyText = async (key, text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify?.(label);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      onNotify?.('Copy blocked — please select and copy manually.');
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
            <div className="mono-label" style={{ color: 'var(--accent-sage)' }}>Website Share Link (Compliant)</div>
            <h2 className="display-title" style={{ fontSize: '1.85rem', marginTop: '0.2rem' }}>
              Share {product.title}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close share modal">
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
          Share your clean <strong>Vega Finds</strong> link below instead of a raw Amazon URL. Every caption includes the required Amazon &amp; ASCI disclosure.
        </p>

        <div className="field">
          <label>Your Website Share URL</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" readOnly value={shareUrl} />
            <button type="button" className="btn-dark" onClick={() => copyText('url', shareUrl, 'Share URL copied!')} style={{ paddingInline: '1rem', whiteSpace: 'nowrap' }}>
              {copiedKey === 'url' ? <Check size={15} /> : <Copy size={15} />}
              <span>{copiedKey === 'url' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <MessageCircle size={16} />
            <span>Share on WhatsApp</span>
          </a>
          <button type="button" className="btn-outline" onClick={() => copyText('ig', igCaption, 'Instagram caption copied!')}>
            {copiedKey === 'ig' ? <Check size={15} /> : <Copy size={15} />}
            <span>{copiedKey === 'ig' ? 'Copied Caption' : 'Copy IG Caption'}</span>
          </button>
        </div>

        <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: '1rem', display: 'grid', gap: '0.6rem' }}>
          <div className="mono-label" style={{ color: 'var(--ink-secondary)' }}>Download Instagram Visual Card</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
            <button type="button" className="icon-btn" onClick={() => handleDownloadCard('story')} disabled={Boolean(downloading)} style={{ justifyContent: 'center', paddingBlock: '0.7rem' }}>
              <Download size={14} />
              <span>{downloading === 'story' ? 'Rendering...' : 'IG Story (9:16)'}</span>
            </button>
            <button type="button" className="icon-btn" onClick={() => handleDownloadCard('post')} disabled={Boolean(downloading)} style={{ justifyContent: 'center', paddingBlock: '0.7rem' }}>
              <Download size={14} />
              <span>{downloading === 'post' ? 'Rendering...' : 'IG Post (1:1)'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
