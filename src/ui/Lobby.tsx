import { useEffect, useRef, useState, type PointerEvent } from 'react';
import QRCode from 'qrcode';
import { Medallion } from '../art/cards.tsx';
import type { RoomView } from '../engine/room.ts';
import { MAX_PLAYERS, MIN_PLAYERS } from '../engine/rules.ts';
import { errorText, useT } from '../i18n.ts';
import { BackendError } from '../net/backend.ts';
import type { RoomApi } from '../net/useRoom.ts';

export function useAction(fn: () => Promise<void>) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    setBusy(true);
    setErr(null);
    try {
      await fn();
    } catch (e) {
      setErr(errorText(t, e instanceof BackendError ? e.code : 'server_error'));
    } finally {
      setBusy(false);
    }
  };
  return { run, busy, err, setErr };
}

/** Fires `onLong` after a ~0.5 s press that doesn't turn into a scroll. */
function useLongPress(onLong: () => void, enabled: boolean) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    start.current = null;
  };
  useEffect(() => clear, []);
  if (!enabled) return {};
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return;
      start.current = { x: e.clientX, y: e.clientY };
      timer.current = setTimeout(() => {
        clear();
        onLong();
      }, 520);
    },
    onPointerMove: (e: PointerEvent) => {
      if (start.current && Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) clear();
    },
    onPointerUp: clear,
    onPointerCancel: clear,
    onPointerLeave: clear,
    onContextMenu: (e: { preventDefault: () => void }) => {
      e.preventDefault(); // right-click on desktop; also stops the phone's own long-press menu
      clear();
      onLong();
    },
  };
}

function PlayerRow({
  name,
  seat,
  isMe,
  isHostPlayer,
  canManage,
  canMove,
  onUp,
  onAskRemove,
}: {
  name: string;
  seat: number;
  isMe: boolean;
  isHostPlayer: boolean;
  canManage: boolean;
  canMove: boolean;
  onUp: () => void;
  onAskRemove: () => void;
}) {
  const { t } = useT();
  const press = useLongPress(onAskRemove, canManage && !isMe);
  return (
    <li className={canManage && !isMe ? 'removable' : undefined} {...press}>
      <span className="seat">{seat}</span>
      <Medallion name={name} size={34} />
      <span className="name">
        <span className="nm">{name}</span>
        <span className="sub">
          {isHostPlayer && <span className="badge">{t('host')}</span>}
          {isMe && <span className="muted">({t('you')})</span>}
        </span>
      </span>
      {canManage && (
        <button
          className="mini-btn"
          aria-label={t('moveUp')}
          title={t('moveUp')}
          disabled={!canMove}
          onPointerDown={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.stopPropagation()}
          onClick={onUp}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M8 3 14 12H2Z" fill="currentColor" />
          </svg>
        </button>
      )}
    </li>
  );
}

function RemoveDialog({ name, onCancel, onRemove }: { name: string; onCancel: () => void; onRemove: () => void }) {
  const { t } = useT();
  return (
    <div className="modal-backdrop" onClick={onCancel} data-testid="remove-dialog">
      <div className="paper modal-sheet" role="dialog" aria-modal="true" aria-labelledby="remove-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="remove-title">{t('removeTitle', { name })}</h2>
        <p>{t('removeBody')}</p>
        <div className="row">
          <button type="button" className="btn ghost" style={{ color: 'var(--ink)' }} onClick={onCancel}>
            {t('cancel')}
          </button>
          <button type="button" className="btn order" onClick={onRemove} data-testid="remove-confirm">
            {t('remove')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Lobby({ room, view, onRules }: { room: RoomApi; view: RoomView; onRules: () => void }) {
  const { t } = useT();
  const [qr, setQr] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [removing, setRemoving] = useState<{ id: string; name: string } | null>(null);
  const isHost = view.me === view.hostId;
  const link = `${location.origin}${location.pathname}?room=${view.code}`;
  const start = useAction(() => room.act({ type: 'start' }));
  const missing = Math.max(0, MIN_PLAYERS - view.players.length);
  const quiet = (a: Parameters<RoomApi['act']>[0]) => room.act(a).catch(() => {});

  useEffect(() => {
    QRCode.toDataURL(link, { margin: 0, width: 256, color: { dark: '#1c1a17', light: '#fbf5e6' } }).then(setQr, () => {});
  }, [link]);

  const copy = async () => {
    try {
      if (navigator.share) await navigator.share({ title: t('appName'), url: link });
      else {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    } catch {
      /* cancelled */
    }
  };

  return (
    <main className="lobby">
      <div>
        <h2 className="section-title">{t('lobby')}</h2>
        <section className="paper">
          <div className="room-code">
            <div style={{ flex: 1 }}>
              <div className="muted" style={{ fontSize: 14 }}>
                {t('roomCode')}
              </div>
              <div className="code" data-testid="room-code">
                {view.code}
              </div>
              <p className="muted" style={{ fontSize: 13, margin: '6px 0 0' }}>
                {t('shareCode')}
              </p>
            </div>
            <div className="qr">{qr && <img src={qr} alt="QR" />}</div>
          </div>
          <button className="btn ghost block" style={{ color: 'var(--ink)', marginTop: 12 }} onClick={copy}>
            {copied ? t('copied') : t('copyLink')}
          </button>
        </section>

        {view.spectating && <div className="status">{t('spectating')}</div>}
      </div>

      <div>
        <h2 className="section-title">
          {t('players')} · {view.players.length}/{MAX_PLAYERS}
        </h2>
        <section className="paper">
          <ul className="lobby-list">
            {view.players.map((p, i) => (
              <PlayerRow
                key={p.id}
                name={p.name}
                seat={i + 1}
                isMe={p.id === view.me}
                isHostPlayer={p.id === view.hostId}
                canManage={isHost}
                canMove={view.players.length > 1}
                onUp={() => quiet({ type: 'move', playerId: p.id, dir: -1 })}
                onAskRemove={() => setRemoving({ id: p.id, name: p.name })}
              />
            ))}
          </ul>
          <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>
            {isHost ? t('seatOrderHost') : t('seatOrder')}
          </p>
        </section>

        <div className="stack" style={{ marginTop: 16 }}>
          {isHost ? (
            <>
              {missing > 0 && <div className="status">{t('needPlayers', { n: missing })}</div>}
              <button className="btn order block" disabled={missing > 0 || start.busy} onClick={start.run} data-testid="start">
                {t('startGame')}
              </button>
            </>
          ) : (
            <div className="status">{t('waitingForHost')}</div>
          )}
          {start.err && <p className="error">{start.err}</p>}
          <button className="btn ghost block" onClick={onRules}>
            {t('howToPlay')}
          </button>
          <button className="btn ghost block" onClick={() => quiet({ type: 'leave' })}>
            {t('leaveRoom')}
          </button>
        </div>
      </div>
      {removing && (
        <RemoveDialog
          name={removing.name}
          onCancel={() => setRemoving(null)}
          onRemove={() => {
            void quiet({ type: 'kick', playerId: removing.id });
            setRemoving(null);
          }}
        />
      )}
    </main>
  );
}
