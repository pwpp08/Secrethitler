import { useState } from 'react';
import { Envelope } from '../art/cards.tsx';
import { sfx, vibrate } from '../device.ts';
import type { GameAction } from '../engine/types.ts';
import type { PlayerGameView } from '../engine/view.ts';
import { useT } from '../i18n.ts';
import { Allies, RoleCards } from './RoleInfo.tsx';

export function NightScreen({ game, play }: { game: PlayerGameView; play: (a: GameAction) => Promise<void> }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const meReady = game.players.find((p) => p.id === game.me)?.nightReady;
  const readyCount = game.players.filter((p) => p.nightReady).length;

  if (meReady) {
    return (
      <div className="overlay">
        <h1 className="overlay-title">{t('nightTitle')}</h1>
        <Envelope open={false} label={t('topSecret')} className="night-envelope-static" />
        <p className="overlay-sub" data-testid="night-waiting">
          {t('waitingForOthers', { n: readyCount, total: game.players.length })}
        </p>
        <div className="tags" style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
          {game.players.map((p) => (
            <span key={p.id} className={`tag ${p.nightReady ? 'good' : ''}`} style={{ background: p.nightReady ? undefined : 'rgba(255,255,255,.12)', color: p.nightReady ? undefined : 'var(--paper-2)' }}>
              {p.nightReady ? '✓ ' : ''}
              {p.name}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="overlay scroll">
      <h1 className="overlay-title">{t('nightTitle')}</h1>
      {!open ? (
        <>
          <p className="overlay-sub">{t('openEnvelope')}</p>
          <button
            className="night-envelope"
            onClick={() => {
              sfx.card();
              vibrate(30);
              setOpen(true);
            }}
            data-testid="open-envelope"
          >
            <Envelope open={false} label={t('topSecret')} />
          </button>
        </>
      ) : (
        <>
          <RoleCards game={game} />
          <Allies game={game} />
          <button className="btn block" style={{ maxWidth: 420 }} onClick={() => play({ type: 'night_ready' })} data-testid="night-ready">
            {t('imReady')}
          </button>
        </>
      )}
    </div>
  );
}
