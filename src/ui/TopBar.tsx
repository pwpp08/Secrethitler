import { useState } from 'react';
import { isMuted, setMuted } from '../device.ts';
import type { RoomView } from '../engine/room.ts';
import { useT } from '../i18n.ts';
import type { ConnStatus } from '../net/backend.ts';

export function LangSwitch() {
  const { lang, setLang } = useT();
  return (
    <div className="lang-switch" role="group" aria-label="Language">
      <button className={lang === 'hu' ? 'on' : ''} onClick={() => setLang('hu')}>
        HU
      </button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>
        EN
      </button>
    </div>
  );
}

export function TopBar({ view, status, onRules }: { view: RoomView | null; status: ConnStatus; onRules: () => void }) {
  const { t } = useT();
  const [muted, setM] = useState(isMuted());
  const g = view?.game;
  return (
    <>
      <header className="topbar">
        <div className="brand">{t('appName')}</div>
        {g && g.phase !== 'night' && <div className="round">· {t('round', { n: g.round })}</div>}
        {view && !g && <div className="round">· {view.code}</div>}
        <div className="spacer" />
        <button
          className="icon-btn"
          aria-label={t('sound')}
          title={t('sound')}
          onClick={() => {
            setMuted(!muted);
            setM(!muted);
          }}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button className="icon-btn" onClick={onRules} aria-label={t('rules')} title={t('rules')}>
          ?
        </button>
        <LangSwitch />
      </header>
      {status !== 'online' && view && <div className="conn-banner">{status === 'offline' ? t('reconnecting') : t('connecting')}</div>}
    </>
  );
}
