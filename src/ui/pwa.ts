import { useEffect } from 'react';
import { registerSW } from 'virtual:pwa-register';

let registered = false;
let updateReady = false;
let applyUpdate: ((reload?: boolean) => Promise<void>) | null = null;
let safeNow = false;

function maybeApply() {
  if (updateReady && safeNow && applyUpdate) {
    updateReady = false;
    void applyUpdate(true); // activates the waiting service worker and reloads
  }
}

/**
 * Registers the service worker and installs new versions as soon as it is safe:
 * on the home screen, in the lobby or after a game — never in the middle of one.
 * (A reload there is harmless: the app rejoins the saved room on start.)
 */
export function usePwaUpdate(safe: boolean) {
  useEffect(() => {
    if (registered || import.meta.env.DEV) return;
    registered = true;
    applyUpdate = registerSW({
      immediate: true,
      onNeedRefresh() {
        updateReady = true;
        maybeApply();
      },
      onRegisteredSW(_url, reg) {
        if (!reg) return;
        // Phones keep tabs and installed apps alive for days: look for updates when reopened.
        const check = () => document.visibilityState === 'visible' && void reg.update().catch(() => {});
        document.addEventListener('visibilitychange', check);
        setInterval(check, 30 * 60 * 1000);
      },
    });
  }, []);

  useEffect(() => {
    safeNow = safe;
    maybeApply();
  }, [safe]);
}
