import { useEffect, useRef } from 'react';
import { CardBack, PolicyCard } from '../art/cards.tsx';
import { BallotBoxIcon, OrderEmblem, PowerIcon, RepublicEmblem } from '../art/emblems.tsx';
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
  const nextPower = game.orderPolicies < 5 ? game.board[game.orderPolicies] : null;

  return (
    <div className="boards">
      <section className="board republic" aria-label={t('republicBoard')}>
        <header className="board-head">
          <RepublicEmblem size={22} />
          <h3>{t('republicBoard')}</h3>
          <RepublicEmblem size={22} />
        </header>
        <div className="board-field">
          <div className="board-strip">{t('board_republic_note')}</div>
          <div className="slots five">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className={`slot ${i === 4 ? 'win' : ''}`} data-testid={`r-slot-${i}`}>
                {i < game.republicPolicies ? (
                  <PolicyCard policy="R" className={i === newR ? 'just-placed' : ''} />
                ) : i === 4 ? (
                  <>
                    <BallotBoxIcon size={24} />
                    <span>{t('republicWins')}</span>
                  </>
                ) : null}
              </div>
            ))}
          </div>
          <div className="tracker" aria-label={t('electionTracker')} data-testid="tracker" data-value={game.electionTracker}>
            <span className="tracker-label">{t('electionTracker')}</span>
            {[1, 2, 3].map((n) => (
              <span key={n} className="tracker-step">
                <span className="tracker-arrow">{t('fail')} ›</span>
                <span className={`dot ${n <= game.electionTracker ? 'on' : ''} ${n === 3 ? 'chaos' : ''}`}>{n === 3 ? '!' : ''}</span>
              </span>
            ))}
          </div>
          <div className="tracker-note">{t('chaosNote')}</div>
        </div>
      </section>

      <div className="piles">
        <div className="pile" title={t('draw')}>
          <CardBack />
          <div>
            <b>{game.drawCount}</b>
            <span>{t('draw')}</span>
          </div>
        </div>
        <div className="pile" title={t('discard')}>
          <CardBack />
          <div>
            <b>{game.discardCount}</b>
            <span>{t('discard')}</span>
          </div>
        </div>
      </div>

      <section className="board order" aria-label={t('orderBoard')}>
        <header className="board-head">
          <OrderEmblem size={22} />
          <h3>{t('orderBoard')}</h3>
          <OrderEmblem size={22} />
        </header>
        <div className="board-field">
          <div className="board-strip">{t('board_order_note')}</div>
          <div className="slots six">
            {game.board.map((power, i) => (
              <div key={i} className={`slot ${i === 5 ? 'win' : ''} ${i >= 3 ? 'danger' : ''}`} data-testid={`o-slot-${i}`}>
                {i < game.orderPolicies ? (
                  <PolicyCard policy="O" className={i === newO ? 'just-placed' : ''} />
                ) : i === 5 ? (
                  <>
                    <OrderEmblem size={20} />
                    <span>{t('orderWins')}</span>
                  </>
                ) : power ? (
                  <>
                    <PowerIcon power={power} size={22} />
                    <span>{t(`power_short_${power}` as MsgKey)}</span>
                    {i === 4 && <span className="veto-mark">+ VETO</span>}
                  </>
                ) : null}
              </div>
            ))}
          </div>
          {nextPower && (
            <div className="board-next">
              <PowerIcon power={nextPower} size={18} /> {t(`power_desc_${nextPower}` as MsgKey)}
            </div>
          )}
          <div className={`board-strip danger ${game.orderPolicies >= 3 ? 'live' : ''}`}>
            {game.orderPolicies >= 3 ? '⚠ ' : ''}
            {t('shadowDanger')}
          </div>
          {game.vetoUnlocked && <div className="board-strip">✦ {t('vetoUnlocked')}</div>}
          <div className="board-foot-note">{t(`board_knows_${game.boardKind}` as MsgKey)}</div>
        </div>
      </section>
    </div>
  );
}
