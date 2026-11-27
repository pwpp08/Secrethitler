import { useState } from 'react';
import { Envelope } from '../art/cards.tsx';
import { vibrate } from '../device.ts';
import type { PlayerGameView } from '../engine/view.ts';
import { useT } from '../i18n.ts';
import { Allies, RoleCards } from './RoleInfo.tsx';

/** "Hold to peek" envelope: shows your secret role only while pressed. */
export function PeekFab({ game }: { game: PlayerGameView }) {
  const { t } = useT();
  const [show, setShow] = useState(false);
  const on = () => {
    vibrate(10);
    setShow(true);
  };
  const off = () => setShow(false);

  return (
    <>
      <button
        className="peek-fab"
        aria-label={t('holdToPeek')}
        onPointerDown={(e) => {
          e.preventDefault();
          (e.target as Element).setPointerCapture?.(e.pointerId);
          on();
        }}
        onPointerUp={off}
        onPointerCancel={off}
        onLostPointerCapture={off}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && on()}
        onKeyUp={off}
        onBlur={off}
        data-testid="peek-fab"
      >
        <Envelope open={show} label={t('topSecret')} />
        <span className="label">{t('holdToPeek')}</span>
      </button>
      {show && (
        <div className="peek-sheet" data-testid="peek-sheet">
          <div className="stack" style={{ justifyItems: 'center' }}>
            <RoleCards game={game} />
            <Allies game={game} showNotes />
          </div>
        </div>
      )}
    </>
  );
}
