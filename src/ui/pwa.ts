import { useEffect } from 'react';
import { registerSW } from 'virtual:pwa-register';

let registered = false;

/** Registers the service worker; new versions activate on the next launch (never mid-game). */
export function usePwaUpdate() {
  useEffect(() => {
    if (registered || import.meta.env.DEV) return;
    registered = true;
    registerSW({ immediate: true });
  }, []);
}
