import { useEffect, useMemo, useRef, useState } from 'react';
import { keepAwake, sfx, vibrate } from '../device.ts';
import type { RoomView } from '../engine/room.ts';
import type { PlayerGameView } from '../engine/view.ts';
import { useT, type MsgKey } from '../i18n.ts';
import type { RoomApi } from '../net/useRoom.ts';
import { Boards } from './Boards.tsx';
import { Dock, targetIds } from './Dock.tsx';
import { EventLayer, useSeenEvents } from './Events.tsx';
import { GameOver } from './GameOver.tsx';
import { HistorySheet } from './HistorySheet.tsx';
import { NightScreen } from './Night.tsx';
import { PeekFab } from './Peek.tsx';
import { PlayerGrid } from './Players.tsx';

function StatusBanner({ game, names }: { game: PlayerGameView; names: Record<string, string> }) {
  const { t } = useT();
  const p = names[game.presidentId];
  const c = names[game.chancellorId ?? game.nomineeId ?? ''] ?? '';
  const mine = game.legal.length > 0;
  let text = '';
  switch (game.phase) {
    case 'nominate':
      text = mine ? t('phase_nominate_me') : t('phase_nominate', { p });
      break;
    case 'vote': {
      const waiting = game.players.filter((x) => x.alive && !x.hasVoted).length;
      text = game.myVote !== null ? t('phase_vote_done', { n: waiting }) : t('phase_vote', { p, c });
      break;
    }
    case 'legislative_president':
      text = mine ? t('phase_leg_pres_me') : t('phase_leg_pres', { p });
      break;
    case 'legislative_chancellor':
      text = mine ? t('phase_leg_chan_me') : t('phase_leg_chan', { c });
      break;
    case 'veto_pending':
      text = mine ? t('phase_veto_me') : t('phase_veto', { p, c });
      break;
    case 'executive':
      text = mine ? t(`phase_exec_me_${game.pendingPower!}` as MsgKey) : t('phase_exec', { p, power: t(`power_${game.pendingPower!}` as MsgKey) });
      break;
    case 'game_over':
      text = t('gameOver');
      break;
  }
  if (!game.alive && game.phase !== 'game_over') text = t('youAreDead');
  return (
    <div className={`status ${mine ? 'mine' : ''}`} data-testid="status" data-phase={game.phase}>
      {game.phase !== 'game_over' && <span className="round-tag">{t('round', { n: game.round })}</span>}
      {game.specialElectionRound && game.phase !== 'game_over' && <span className="badge" style={{ marginRight: 8 }}>{t('specialElection')}</span>}
      {text}
    </div>
  );
}

export function Game({ room, view, game, onRules }: { room: RoomApi; view: RoomView; game: PlayerGameView; onRules: () => void }) {
  const { t } = useT();
  const [selected, setSelected] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [hideOver, setHideOver] = useState(false);
  const names = useMemo(() => Object.fromEntries(game.players.map((p) => [p.id, p.name])), [game.players]);
  const targets = useMemo(() => targetIds(game), [game]);
  const [seen, setSeen] = useSeenEvents(view.code, view.gameNo, game.events);
  const idle = !game.events.some((e) => e.seq > seen);

  // Keep the screen on during a game.
  useEffect(() => {
    void keepAwake(game.phase !== 'game_over');
    const onVis = () => document.visibilityState === 'visible' && keepAwake(game.phase !== 'game_over');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [game.phase]);

  // Clear a stale selection when the situation changes.
  const situation = `${game.round}-${game.phase}`;
  useEffect(() => setSelected(null), [situation]);
  useEffect(() => setHideOver(false), [view.gameNo]);

  // Nudge the player when it becomes their turn.
  const myTurn = game.legal.length > 0 && game.phase !== 'night';
  const prevTurn = useRef(false);
  useEffect(() => {
    if (myTurn && !prevTurn.current) {
      sfx.turn();
      vibrate([20, 60, 20]);
    }
    prevTurn.current = myTurn;
  }, [myTurn, situation]);

  if (game.phase === 'night') return <NightScreen game={game} play={room.play} />;

  const over = game.phase === 'game_over';

  return (
    <main>
      <div className="status-row">
        <StatusBanner game={game} names={names} />
        {!over && <PeekFab game={game} />}
      </div>
      <Boards game={game} />
      <h2 className="section-title">{t('players')}</h2>
      <PlayerGrid game={game} selectable={targets} selected={selected} onSelect={setSelected} />
      <div className="row wrap" style={{ marginTop: 16 }}>
        <button className="btn ghost" onClick={() => setHistoryOpen(true)}>
          {t('log')}
        </button>
        <button className="btn ghost" onClick={onRules}>
          {t('rules')}
        </button>
        {over && hideOver && (
          <button className="btn order" onClick={() => setHideOver(false)}>
            {t('gameOver')}
          </button>
        )}
      </div>

      {!over && <Dock game={game} play={room.play} selected={selected} clearSelected={() => setSelected(null)} names={names} />}
      <EventLayer key={view.gameNo} game={game} seen={seen} setSeen={setSeen} />
      {historyOpen && <HistorySheet history={game.history} names={names} onClose={() => setHistoryOpen(false)} />}
      {over && idle && !hideOver && <GameOver game={game} view={view} room={room} onHide={() => setHideOver(true)} />}
    </main>
  );
}
