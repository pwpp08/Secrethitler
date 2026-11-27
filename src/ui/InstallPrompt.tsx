import { useEffect, useState, useSyncExternalStore } from 'react';
import { useT } from '../i18n.ts';
import { storage } from '../net/backend.ts';

/** Chrome/Edge/Samsung's install event (not in the TS DOM types yet). */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

const ASKED_KEY = 'sc.installAsked';
let deferred: InstallEvent | null = null;
const subs = new Set<() => void>();
const notify = () => subs.forEach((f) => f());

// Registered at import time: the event can fire before React has mounted.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // we show our own prompt instead of Chrome's mini-infobar
    deferred = e as InstallEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    storage(ASKED_KEY, '1');
    notify();
  });
}

function useDeferredPrompt() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => deferred,
  );
}

function isStandalone() {
  return matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
}

function isIos() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function ShareGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" />
      <path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" />
    </svg>
  );
}

/** One-time "add to home screen" popup for phones, shown on the home screen only. */
export function InstallPrompt({ active }: { active: boolean }) {
  const { t } = useT();
  const prompt = useDeferredPrompt();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!active || open) return;
    if (storage(ASKED_KEY) || isStandalone() || !matchMedia('(pointer: coarse)').matches) return;
    // Give Chrome a moment to offer its install event before deciding which version to show.
    const id = setTimeout(() => {
      if (storage(ASKED_KEY) || isStandalone()) return;
      storage(ASKED_KEY, '1'); // only ever shown once
      setOpen(true);
    }, 2500);
    return () => clearTimeout(id);
  }, [active, open]);

  if (!open) return null;
  const close = () => setOpen(false);
  const install = async () => {
    if (!prompt) return;
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      /* already used or blocked */
    }
    deferred = null;
    notify();
    close();
  };

  const ios = isIos();
  return (
    <div className="install-backdrop" onClick={close} data-testid="install-prompt">
      <div className="paper install-sheet" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={(e) => e.stopPropagation()}>
        <div className="install-head">
          <img src="/apple-touch-icon.png" alt="" />
          <h2 id="install-title">{t('installTitle')}</h2>
        </div>
        <p>{t('installWhy')}</p>
        {prompt && !ios ? (
          <div className="row">
            <button type="button" className="btn ghost paper-ghost" style={{ color: 'var(--ink)' }} onClick={close}>
              {t('notNow')}
            </button>
            <button type="button" className="btn order" onClick={install} data-testid="install-now">
              {t('installApp')}
            </button>
          </div>
        ) : (
          <>
            <ol className="install-steps">
              {ios ? (
                <>
                  <li>
                    {t('installIos1')}{' '}
                    <span className="glyph">
                      <ShareGlyph />
                    </span>
                  </li>
                  <li>{t('installIos2')}</li>
                  <li>{t('installIos3')}</li>
                </>
              ) : (
                <>
                  <li>
                    {t('installAndroid1')} <span className="glyph">⋮</span>
                  </li>
                  <li>{t('installAndroid2')}</li>
                </>
              )}
            </ol>
            <button type="button" className="btn order block" onClick={close}>
              {t('gotIt')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
