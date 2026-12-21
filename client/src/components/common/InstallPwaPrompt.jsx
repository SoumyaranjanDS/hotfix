import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

const DISMISS_KEY = 'hotfix_pwa_dismissed_at';
const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;

function isStandalone() {
  if (typeof window === 'undefined') return true;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true
  );
}

function isIosSafari() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iphone|ipad|ipod/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
}

export function InstallPwaPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
      return ts > 0 && Date.now() - ts < SNOOZE_MS;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isStandalone() || dismissed) return;

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const onInstalled = () => {
      setDeferredPrompt(null);
      setShowIosHint(false);
      setDismissed(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    if (isIosSafari()) {
      const timer = setTimeout(() => setShowIosHint(true), 1800);
      return () => {
        clearTimeout(timer);
        window.removeEventListener('beforeinstallprompt', onBeforeInstall);
        window.removeEventListener('appinstalled', onInstalled);
      };
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [dismissed]);

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
    setDismissed(true);
    setDeferredPrompt(null);
    setShowIosHint(false);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setDismissed(true);
    }
  };

  if (dismissed || isStandalone() || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  return (
    <div className="fixed bottom-24 inset-x-0 z-40 px-4 flex justify-center pointer-events-none">
      <div className="pointer-events-auto w-full max-w-[400px] rounded-[18px] bg-[#18181b]/90 backdrop-blur-xl border border-white/15 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.85)] p-3 flex items-center gap-3">
        <img
          src="/icon-192.png"
          alt="hotfix"
          className="w-10 h-10 rounded-[11px] shrink-0 ring-1 ring-white/15"
        />

        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-[#f4f4f5] leading-tight">
            Install hotfix
          </p>
          {showIosHint && !deferredPrompt ? (
            <p className="text-[11px] text-white/65 leading-snug mt-0.5 flex items-center gap-1 flex-wrap">
              <span>Tap</span>
              <Share className="w-3 h-3 inline text-sky-400" />
              <span>then &ldquo;Add to Home Screen&rdquo; for offline &amp; alerts.</span>
            </p>
          ) : (
            <p className="text-[11px] text-white/65 leading-snug mt-0.5 truncate">
              Offline access · Instant launch · Push alerts
            </p>
          )}
        </div>

        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            className="px-3 py-1.5 rounded-[11px] bg-[#f4f4f5] text-[#121016] text-xs font-bold flex items-center gap-1.5 shrink-0 hover:bg-white active:scale-95 transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          className="p-1.5 rounded-lg text-white/45 hover:text-white hover:bg-white/10 transition shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
