import { useEffect, useState } from 'react';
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

export function Lobby({ room, view, onRules }: { room: RoomApi; view: RoomView; onRules: () => void }) {
  const { t } = useT();
  const [qr, setQr] = useState<string>('');
  const [copied, setCopied] = useState(false);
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
              <li key={p.id}>
                <span className="seat">{i + 1}</span>
                <Medallion name={p.name} size={34} />
                <span className="name">
                  <span className="nm">{p.name}</span>
                  <span className="sub">
                    {p.id === view.hostId && <span className="badge">{t('host')}</span>}
                    {p.id === view.me && <span className="muted">({t('you')})</span>}
                  </span>
                </span>
                {isHost && (
                  <>
                    <button className="mini-btn" aria-label="up" disabled={i === 0} onClick={() => quiet({ type: 'move', playerId: p.id, dir: -1 })}>
                      ▲
                    </button>
                    <button
                      className="mini-btn"
                      aria-label="down"
                      disabled={i === view.players.length - 1}
                      onClick={() => quiet({ type: 'move', playerId: p.id, dir: 1 })}
                    >
                      ▼
                    </button>
                    {p.id !== view.me && (
                      <button
                        className="mini-btn"
                        aria-label={t('remove')}
                        title={t('remove')}
                        onClick={() => quiet({ type: 'kick', playerId: p.id })}
                      >
                        ✕
                      </button>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
          <p className="muted" style={{ fontSize: 13, marginBottom: 0 }}>
            {t('seatOrder')}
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
    </main>
  );
}
