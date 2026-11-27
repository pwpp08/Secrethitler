import { useEffect, useRef } from 'react';
import { CardBack, PolicyCard } from '../art/cards.tsx';
import { OrderEmblem, PowerIcon, RepublicEmblem } from '../art/emblems.tsx';
import type { PlayerGameView } from '../engine/view.ts';
import { useT, type MsgKey } from '../i18n.ts';

function useJustPlaced(count: number) {
  const prev = useRef(count);
  const placed = count > prev.current ? count - 1 : -1;
  useEffect(() => {
    prev.current = count;
  }, [count]);
  return placed;
}

export function Boards({ game }: { game: PlayerGameView }) {
  const { t } = useT();
  const newR = useJustPlaced(game.republicPolicies);
  const newO = useJustPlaced(game.orderPolicies);

  return (
    <div className="boards">
      <section className="board republic" aria-label={t('republicBoard')}>
        <div className="board-title">
          <RepublicEmblem size={24} />
          {t('republicBoard')}
        </div>
        <div className="slots five">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className={`slot ${i === 4 ? 'win' : ''}`} data-testid={`r-slot-${i}`}>
              {i < game.republicPolicies ? (
                <PolicyCard policy="R" label={t('republicDecree')} decree={t('decree')} className={i === newR ? 'just-placed' : ''} />
              ) : i === 4 ? (
                <>
                  <span style={{ fontSize: 18 }}>★</span>
                  {t('republicWins')}
                </>
              ) : null}
            </div>
          ))}
        </div>
        <div className="board-foot">
          <div className="tracker" aria-label={t('electionTracker')} data-testid="tracker" data-value={game.electionTracker}>
            <span>{t('electionTracker')}</span>
            {[1, 2, 3].map((n) => (
              <span key={n} className={`dot ${n <= game.electionTracker ? 'on' : ''} ${n === 3 ? 'chaos' : ''}`}>
                {n === 3 ? '!' : ''}
              </span>
            ))}
          </div>
          <div className="piles">
            <span className="pile" title={t('draw')}>
              <CardBack />
              {game.drawCount}
            </span>
            <span className="pile" title={t('discard')} style={{ opacity: 0.75 }}>
              <CardBack />
              {game.discardCount}
            </span>
          </div>
        </div>
      </section>

      <section className="board order" aria-label={t('orderBoard')}>
        <div className="board-title">
          <OrderEmblem size={24} />
          {t('orderBoard')}
        </div>
        <div className="slots six">
          {game.board.map((power, i) => (
            <div key={i} className={`slot ${i === 5 ? 'win' : ''} ${i >= 3 ? 'danger' : ''}`} data-testid={`o-slot-${i}`}>
              {i < game.orderPolicies ? (
                <PolicyCard policy="O" label={t('orderDecree')} decree={t('decree')} className={i === newO ? 'just-placed' : ''} />
              ) : i === 5 ? (
                <>
                  <OrderEmblem size={22} />
                  {t('orderWins')}
                </>
              ) : power ? (
                <>
                  <PowerIcon power={power} size={22} />
                  {t(`power_short_${power}` as MsgKey)}
                  {i === 4 && <span style={{ color: 'var(--brass-light)' }}>+ VETO</span>}
                </>
              ) : null}
            </div>
          ))}
        </div>
        <div className="danger-note">
          {game.orderPolicies >= 3 ? '⚠ ' : ''}
          {t('shadowDanger')} ({'≥'}3)
          {game.vetoUnlocked && <div style={{ marginTop: 4 }}>✦ {t('vetoUnlocked')}</div>}
        </div>
      </section>
    </div>
  );
}
