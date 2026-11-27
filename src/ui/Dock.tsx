import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { BallotCard, PolicyCard } from '../art/cards.tsx';
import type { GameAction } from '../engine/types.ts';
import type { PlayerGameView } from '../engine/view.ts';
import { sfx, vibrate } from '../device.ts';
import { errorText, useT } from '../i18n.ts';
import { BackendError } from '../net/backend.ts';

/** Fixed bottom panel; publishes its height so the page can pad for it. */
function DockShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const set = () => document.documentElement.style.setProperty('--dock-h', `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      document.documentElement.style.setProperty('--dock-h', '0px');
    };
  }, []);
  return (
    <div className="dock" ref={ref} data-testid="dock">
      <div className="dock-inner">{children}</div>
    </div>
  );
}

const TARGET_ACTIONS = ['nominate', 'investigate', 'special_election', 'execute'] as const;

export function targetIds(game: PlayerGameView): Set<string> {
  const s = new Set<string>();
  for (const a of game.legal) if ((TARGET_ACTIONS as readonly string[]).includes(a.type) && 'targetId' in a) s.add(a.targetId);
  return s;
}

export function Dock({
  game,
  play,
  selected,
  clearSelected,
  names,
}: {
  game: PlayerGameView;
  play: (a: GameAction) => Promise<void>;
  selected: string | null;
  clearSelected: () => void;
  names: Record<string, string>;
}) {
  const { t } = useT();
  const [picked, setPicked] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const phaseKey = `${game.round}-${game.phase}-${game.hand?.join('')}`;

  useEffect(() => {
    setPicked(null);
    setErr(null);
  }, [phaseKey]);

  const send = async (a: GameAction) => {
    setBusy(true);
    setErr(null);
    try {
      await play(a);
      clearSelected();
      setPicked(null);
    } catch (e) {
      setErr(errorText(t, e instanceof BackendError ? e.code : 'server_error'));
    } finally {
      setBusy(false);
    }
  };

  const legalTypes = new Set(game.legal.map((a) => a.type));
  const errorEl = err && <p className="error" style={{ margin: 0, color: 'var(--paper)' }}>{err}</p>;

  if (!game.alive && game.phase !== 'game_over') {
    return (
      <DockShell>
        <div className="hint">☠ {t('youAreDead')}</div>
      </DockShell>
    );
  }

  // Voting
  if (legalTypes.has('vote')) {
    return (
      <DockShell>
        <div className="hint">{t('phase_vote', { p: names[game.presidentId], c: names[game.nomineeId!] })}</div>
        <div className="ballots">
          {[true, false].map((ja) => (
            <button
              key={String(ja)}
              className={`ballot-btn ${game.myVote === ja ? 'chosen' : game.myVote !== null ? 'unchosen' : ''}`}
              onClick={() => {
                sfx.card();
                vibrate(15);
                void send({ type: 'vote', ja });
              }}
              disabled={busy}
              data-testid={ja ? 'vote-ja' : 'vote-nein'}
            >
              <BallotCard ja={ja} />
            </button>
          ))}
        </div>
        {errorEl}
      </DockShell>
    );
  }

  // Legislative: president discards / chancellor enacts
  if (legalTypes.has('president_discard') || legalTypes.has('chancellor_enact')) {
    const isPres = legalTypes.has('president_discard');
    const hand = game.hand ?? [];
    return (
      <DockShell>
        <div className="hint">{isPres ? t('phase_leg_pres_me') : game.vetoRequested ? t('vetoRefused') : t('phase_leg_chan_me')}</div>
        <div className="hand">
          {hand.map((c, i) => (
            <button
              key={`${phaseKey}-${i}`}
              className={`hand-card ${picked === i ? 'picked' : ''}`}
              onClick={() => {
                sfx.card();
                setPicked(i);
              }}
              data-testid={`hand-${i}`}
              data-policy={c}
            >
              <PolicyCard policy={c} label={c === 'R' ? t('republicDecree') : t('orderDecree')} decree={t('decree')} />
              {picked === i && <span className="pick-label">{isPres ? t('discardThis') : t('enactThis')}</span>}
            </button>
          ))}
        </div>
        <div className="row" style={{ marginTop: 6 }}>
          {legalTypes.has('request_veto') && (
            <button className="btn ghost" disabled={busy} onClick={() => send({ type: 'request_veto' })} data-testid="request-veto">
              {t('requestVeto')}
            </button>
          )}
          <button
            className={`btn ${isPres ? '' : 'order'}`}
            disabled={picked === null || busy}
            onClick={() => send(isPres ? { type: 'president_discard', index: picked! } : { type: 'chancellor_enact', index: picked! })}
            data-testid="confirm-card"
          >
            {isPres ? t('discardThis') : t('enactThis')}
          </button>
        </div>
        {errorEl}
      </DockShell>
    );
  }

  if (legalTypes.has('veto_response')) {
    return (
      <DockShell>
        <div className="hint">{t('phase_veto_me')}</div>
        <div className="hand">
          {(game.hand ?? []).map((c, i) => (
            <div key={i} className="hand-card" style={{ cursor: 'default' }}>
              <PolicyCard policy={c} label={c === 'R' ? t('republicDecree') : t('orderDecree')} decree={t('decree')} />
            </div>
          ))}
        </div>
        <div className="row">
          <button className="btn paper" disabled={busy} onClick={() => send({ type: 'veto_response', agree: true })} data-testid="veto-agree">
            {t('agreeVeto')}
          </button>
          <button className="btn" disabled={busy} onClick={() => send({ type: 'veto_response', agree: false })} data-testid="veto-refuse">
            {t('refuseVeto')}
          </button>
        </div>
        {errorEl}
      </DockShell>
    );
  }

  if (legalTypes.has('peek_done')) {
    return (
      <DockShell>
        <div className="hint">{t('phase_exec_me_peek')}</div>
        <div className="hand">
          {(game.peek ?? []).map((c, i) => (
            <div key={i} className="hand-card" style={{ cursor: 'default' }}>
              <PolicyCard policy={c} label={c === 'R' ? t('republicDecree') : t('orderDecree')} decree={t('decree')} />
            </div>
          ))}
        </div>
        <button className="btn block" disabled={busy} onClick={() => send({ type: 'peek_done' })} data-testid="peek-done">
          {t('done')}
        </button>
        {errorEl}
      </DockShell>
    );
  }

  // Target selection (nominate / powers)
  const targetAction = game.legal.find((a) => 'targetId' in a);
  if (targetAction) {
    const type = targetAction.type as (typeof TARGET_ACTIONS)[number];
    const hint =
      type === 'nominate'
        ? t('phase_nominate_me')
        : type === 'investigate'
          ? t('phase_exec_me_investigate')
          : type === 'special_election'
            ? t('phase_exec_me_special_election')
            : t('phase_exec_me_execute');
    const label = { nominate: 'nominate', investigate: 'investigate', special_election: 'appoint', execute: 'execute' } as const;
    return (
      <DockShell>
        <div className="hint">{hint}</div>
        <button
          className={`btn block ${type === 'execute' ? 'order' : ''}`}
          disabled={!selected || busy}
          onClick={() => {
            if (type === 'execute') sfx.shot();
            void send({ type, targetId: selected! } as GameAction);
          }}
          data-testid="confirm-target"
        >
          {selected ? t(label[type], { name: names[selected] }) : `↑ ${t('tapPlayer')}`}
        </button>
        {errorEl}
      </DockShell>
    );
  }

  return null;
}
