import { useCallback, useEffect, useMemo, useState } from 'react';
import { BallotCard, CardBack, MembershipCard, PolicyCard } from '../art/cards.tsx';
import { PowerIcon } from '../art/emblems.tsx';
import { sfx, vibrate } from '../device.ts';
import type { GameEvent } from '../engine/types.ts';
import type { PlayerGameView } from '../engine/view.ts';
import { useT, type MsgKey } from '../i18n.ts';

function seenKey(code: string, gameNo: number) {
  return `sc.seen.${code}.${gameNo}`;
}

function readSeen(code: string, gameNo: number, fallback: number): number {
  try {
    const v = sessionStorage.getItem(seenKey(code, gameNo));
    if (v !== null) return Number(v);
  } catch {
    /* ignore */
  }
  return fallback;
}

const OVERLAY_TYPES = new Set(['vote_result', 'enacted', 'executed', 'investigated']);

/**
 * Tracks which public events this device has already shown, per game.
 * On first mount (e.g. after a reload) old events are not replayed.
 */
export function useSeenEvents(code: string, gameNo: number, events: GameEvent[]): [number, (n: number) => void] {
  const latest = events.at(-1)?.seq ?? 0;
  const [state, setState] = useState(() => ({ gameNo, seen: readSeen(code, gameNo, latest) }));
  let seen = state.seen;
  if (state.gameNo !== gameNo) {
    seen = readSeen(code, gameNo, 0);
    setState({ gameNo, seen });
  }
  const markSeen = useCallback(
    (n: number) => {
      setState((s) => ({ ...s, seen: Math.max(s.seen, n) }));
      try {
        sessionStorage.setItem(seenKey(code, gameNo), String(n));
      } catch {
        /* ignore */
      }
    },
    [code, gameNo],
  );
  return [seen, markSeen];
}

/**
 * Plays public events (vote reveal, enacted decree, execution…) one at a time
 * as full-screen moments, and shows the minor ones as toasts.
 */
export function EventLayer({ game, seen, setSeen }: { game: PlayerGameView; seen: number; setSeen: (n: number) => void }) {
  const { t } = useT();
  const names = useMemo(() => Object.fromEntries(game.players.map((p) => [p.id, p.name])), [game.players]);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);

  const queue = game.events.filter((e) => e.seq > seen);
  // Minor events become toasts immediately.
  const current = queue[0] ?? null;
  const isOverlay = current && OVERLAY_TYPES.has(current.type) && !(current.type === 'investigated' && current.presidentId !== game.me);

  useEffect(() => {
    if (!current || isOverlay) return;
    const text = toastText(current);
    if (text) {
      const id = current.seq;
      setToasts((ts) => [...ts, { id, text }]);
      setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 4000);
    }
    setSeen(current.seq);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.seq]);

  function toastText(e: GameEvent): string | null {
    switch (e.type) {
      case 'vetoed':
        return t('ev_vetoed');
      case 'investigated':
        return t('ev_investigated', { p: names[e.presidentId], t: names[e.targetId] });
      case 'peeked':
        return t('ev_peeked', { p: names[e.presidentId] });
      case 'special_election':
        return t('ev_special', { p: names[e.presidentId], t: names[e.targetId] });
      case 'reshuffled':
        return t('ev_reshuffled');
      default:
        return null;
    }
  }

  return (
    <>
      <div className="toast-stack" aria-live="polite">
        {toasts.map((x) => (
          <div key={x.id} className="toast">
            {x.text}
          </div>
        ))}
      </div>
      {current && isOverlay && <EventOverlay key={current.seq} ev={current} game={game} names={names} onDone={() => setSeen(current.seq)} t={t} />}
    </>
  );
}

function EventOverlay({
  ev,
  game,
  names,
  onDone,
  t,
}: {
  ev: GameEvent;
  game: PlayerGameView;
  names: Record<string, string>;
  onDone: () => void;
  t: ReturnType<typeof useT>['t'];
}) {
  const duration = ev.type === 'vote_result' ? 5200 : ev.type === 'investigated' ? 60_000 : 4200;
  useEffect(() => {
    const timer = setTimeout(onDone, duration);
    if (ev.type === 'vote_result') {
      sfx.drum();
      setTimeout(() => {
        sfx.stamp();
        vibrate(40);
      }, 1500);
    } else if (ev.type === 'enacted') {
      setTimeout(() => sfx.card(), 300);
      setTimeout(() => {
        sfx.stamp();
        vibrate([30, 40, 30]);
      }, 1100);
    } else if (ev.type === 'executed') {
      sfx.shot();
      vibrate([80, 40, 80]);
    }
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  let body;
  switch (ev.type) {
    case 'vote_result': {
      const ids = game.players.filter((p) => p.id in ev.votes).map((p) => p.id);
      const ja = ids.filter((id) => ev.votes[id]).length;
      body = (
        <>
          <h1 className="overlay-title">{t('ev_theVote')}</h1>
          <p className="overlay-sub">
            {t('president')}: <b>{names[ev.presidentId]}</b> · {t('chancellor')}: <b>{names[ev.chancellorId]}</b>
          </p>
          <div className="vote-grid">
            {ids.map((id, i) => (
              <div className="vote-cell" key={id}>
                <div className="flipper">
                  <div className="flipper-inner" style={{ animationDelay: `${0.5 + i * 0.07}s` }}>
                    <div className="back">
                      <CardBack />
                    </div>
                    <div className="front">
                      <BallotCard ja={ev.votes[id]} />
                    </div>
                  </div>
                </div>
                <span className="nm">{names[id]}</span>
              </div>
            ))}
          </div>
          <div style={{ animation: 'fade-in .3s 1.4s backwards' }}>
            <span className={`stamp-text ${ev.elected ? 'good' : 'bad'}`} style={{ animationDelay: '1.4s' }} data-testid="vote-stamp">
              {ev.elected ? t('ev_elected') : t('ev_rejected')}
            </span>
            <p className="overlay-sub" style={{ marginTop: 10 }}>
              Ja! {ja} · Nein! {ids.length - ja}
            </p>
          </div>
        </>
      );
      break;
    }
    case 'enacted':
      body = (
        <>
          {ev.chaos && (
            <p className="overlay-sub" style={{ color: 'var(--brass-light)', fontWeight: 700 }}>
              {t('chaos')}! {t('ev_chaos')}
            </p>
          )}
          <div className="big-card">
            <div className="flipper-inner">
              <div className="back">
                <CardBack />
              </div>
              <div className="front">
                <PolicyCard policy={ev.policy} label={ev.policy === 'R' ? t('republicDecree') : t('orderDecree')} decree={t('decree')} />
              </div>
            </div>
          </div>
          <span className={`stamp-text ${ev.policy === 'R' ? 'good' : 'bad'}`} style={{ animationDelay: '1.1s', fontSize: 'clamp(24px,7vw,40px)' }}>
            {t(`ev_enacted_${ev.policy}` as MsgKey)}
          </span>
        </>
      );
      break;
    case 'executed':
      body = (
        <>
          <div style={{ color: 'var(--paper)' }}>
            <PowerIcon power="execute" size={84} />
          </div>
          <h1 className="overlay-title">{t('ev_executed', { name: names[ev.targetId] })}</h1>
          {ev.targetId === game.me && <p className="overlay-sub">{t('youAreDead')}</p>}
        </>
      );
      break;
    case 'investigated': {
      const note = [...game.notes].reverse().find((n) => n.kind === 'investigation' && n.targetId === ev.targetId);
      body = (
        <>
          <p className="overlay-sub">{t('investigationResult', { name: names[ev.targetId] })}</p>
          {note?.team && (
            <div className="role-reveal">
              <MembershipCard team={note.team} header={t('partyMembership')} name={t(`team_${note.team}` as MsgKey)} />
            </div>
          )}
          <h1 className="overlay-title" style={{ fontSize: 28 }}>
            {names[ev.targetId]} → {note?.team ? t(`team_${note.team}` as MsgKey) : '?'}
          </h1>
        </>
      );
      break;
    }
    default:
      body = null;
  }

  return (
    <div className="overlay" onClick={onDone} role="dialog" data-testid={`event-${ev.type}`}>
      {body}
      <div className="tap">{t('tapToContinue')}</div>
    </div>
  );
}
