import { useEffect } from 'react';
import { RoleCard } from '../art/cards.tsx';
import { sfx } from '../device.ts';
import { teamOf } from '../engine/engine.ts';
import type { RoomView } from '../engine/room.ts';
import type { PlayerGameView } from '../engine/view.ts';
import { useT, type MsgKey } from '../i18n.ts';
import type { RoomApi } from '../net/useRoom.ts';
import { HistoryTable } from './HistorySheet.tsx';
import { useAction } from './Lobby.tsx';

export function GameOver({ game, view, room, onHide }: { game: PlayerGameView; view: RoomView; room: RoomApi; onHide: () => void }) {
  const { t } = useT();
  const names = Object.fromEntries(game.players.map((p) => [p.id, p.name]));
  const isHost = view.me === view.hostId;
  const again = useAction(() => room.act({ type: 'start' }));
  const lobby = useAction(() => room.act({ type: 'back_to_lobby' }));
  const iWon = game.winner === teamOf(game.myRole);

  useEffect(() => {
    sfx.fanfare(iWon);
  }, [iWon]);

  return (
    <div className="overlay scroll" role="dialog" data-testid="game-over">
      <div className="tap">{t('gameOver')}</div>
      <span className={`stamp-text ${game.winner === 'republic' ? 'good' : 'bad'}`} data-testid="winner" data-winner={game.winner}>
        {t(`winner_${game.winner}` as MsgKey)}
      </span>
      <p className="overlay-sub">{t(`win_${game.winReason}` as MsgKey)}</p>

      <h2 className="section-title" style={{ width: '100%', maxWidth: 560 }}>
        {t('allRoles')}
      </h2>
      <div className="roles-grid">
        {game.players.map((p) => {
          const role = game.revealedRoles![p.id];
          return (
            <div className="cell" key={p.id} style={{ opacity: p.alive ? 1 : 0.6 }}>
              <RoleCard role={role} header={t('secretRole')} name={t(`role_${role}` as MsgKey)} />
              <span>
                {p.alive ? '' : '✕ '}
                {p.name}
              </span>
            </div>
          );
        })}
      </div>

      <h2 className="section-title" style={{ width: '100%', maxWidth: 560 }}>
        {t('history')}
      </h2>
      <div className="paper drawer">
        <HistoryTable history={game.history} names={names} />
      </div>

      <div className="stack" style={{ width: '100%', maxWidth: 420 }}>
        {isHost ? (
          <>
            <button className="btn order block" onClick={again.run} disabled={again.busy} data-testid="new-game">
              {t('newGame')}
            </button>
            <button className="btn ghost block" onClick={lobby.run} disabled={lobby.busy}>
              {t('backToLobby')}
            </button>
          </>
        ) : (
          <div className="status">{t('waitingForHost')}</div>
        )}
        {(again.err || lobby.err) && <p className="error">{again.err || lobby.err}</p>}
        <button className="btn ghost block" onClick={onHide}>
          {t('close')}
        </button>
      </div>
    </div>
  );
}
