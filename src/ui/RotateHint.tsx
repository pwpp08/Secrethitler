import { useEffect } from 'react';
import { useT } from '../i18n.ts';

/** A phone, not a tablet: its short side is under 600 CSS px. */
const isPhone = () => Math.min(screen.width, screen.height) < 600 && matchMedia('(pointer: coarse)').matches;

/**
 * Phones play upright; tablets may turn sideways.
 * The installed app on Android can lock the orientation itself. Everywhere else
 * (iOS, browser tabs) a sideways phone gets a "turn it upright" screen from CSS.
 */
export function RotateHint() {
  const { t } = useT();

  useEffect(() => {
    if (!isPhone()) return;
    const lock = () => {
      const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
      o?.lock?.('portrait').catch(() => {}); // only allowed for installed apps / fullscreen
    };
    lock();
    document.addEventListener('visibilitychange', lock);
    return () => document.removeEventListener('visibilitychange', lock);
  }, []);

  return (
    <div className="rotate-hint" role="alertdialog" aria-label={t('rotateTitle')}>
      <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
        <rect x="24" y="8" width="24" height="44" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="36" cy="46" r="2" fill="currentColor" />
        <path d="M14 46a22 22 0 0 0 16 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M26 66l5-2-2-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 className="overlay-title">{t('rotateTitle')}</h1>
      <p className="overlay-sub">{t('rotateBody')}</p>
    </div>
  );
}
