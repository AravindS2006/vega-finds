import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

export default function PwaUpdateToast() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <div className="toast-notice" role="status">
      <Download size={15} color="#C84B31" />
      <span>Install <strong>Vega Finds</strong> app for quick sharing</span>
      <button
        type="button"
        onClick={handleInstall}
        style={{ color: '#F6F3EE', textDecoration: 'underline', fontWeight: 600, fontSize: '0.8rem', padding: 0 }}
      >
        Install
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss install prompt"
        style={{ color: '#B3AA9D', padding: 0, display: 'inline-flex' }}
      >
        <X size={14} />
      </button>
    </div>
  );
}
