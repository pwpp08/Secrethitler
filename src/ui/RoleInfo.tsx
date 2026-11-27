import { MembershipCard, Medallion, PolicyCard, RoleCard } from '../art/cards.tsx';
import { teamOf } from '../engine/engine.ts';
import { shadowKnowsOrder } from '../engine/rules.ts';
import type { PlayerGameView } from '../engine/view.ts';
import { useT, type MsgKey } from '../i18n.ts';

export function RoleCards({ game }: { game: PlayerGameView }) {
  const { t } = useT();
  const team = teamOf(game.myRole);
  return (
    <div className="role-reveal">
      <RoleCard role={game.myRole} header={t('secretRole')} name={t(`role_${game.myRole}` as MsgKey)} />
      <MembershipCard team={team} header={t('partyMembership')} name={t(`team_${team}` as MsgKey)} />
    </div>
  );
}

export function Allies({ game, showNotes }: { game: PlayerGameView; showNotes?: boolean }) {
  const { t } = useT();
  const names = Object.fromEntries(game.players.map((p) => [p.id, p.name]));
  const known = Object.entries(game.knownRoles);
  const orderMembers = known.filter(([, r]) => r === 'order').map(([id]) => id);
  const shadow = known.find(([, r]) => r === 'shadow')?.[0];
  const n = game.players.length;

  return (
    <div className="paper allies">
      <p style={{ margin: '0 0 8px', fontWeight: 700 }}>{t(`goal_${game.myRole}` as MsgKey)}</p>
      {game.myRole === 'republican' && <p className="muted" style={{ margin: 0 }}>{t('youKnowNothing')}</p>}
      {game.myRole === 'shadow' && !shadowKnowsOrder(n) && <p className="muted" style={{ margin: 0 }}>{t('shadowKnowsNothing')}</p>}
      {orderMembers.length > 0 && (
        <>
          <div style={{ marginTop: 8, fontFamily: 'var(--font-label)', letterSpacing: 1 }}>{t('orderMembersAre')}</div>
          <ul>
            {orderMembers.map((id) => (
              <li key={id}>
                <Medallion name={names[id]} size={26} /> {names[id]}
              </li>
            ))}
          </ul>
        </>
      )}
      {shadow && (
        <>
          <div style={{ marginTop: 8, fontFamily: 'var(--font-label)', letterSpacing: 1 }}>{t('shadowIs')}</div>
          <ul>
            <li>
              <Medallion name={names[shadow]} size={26} /> {names[shadow]}
            </li>
          </ul>
          {!shadowKnowsOrder(n) && <p className="muted" style={{ margin: '6px 0 0', fontSize: 13 }}>{t('shadowDoesNotKnow')}</p>}
        </>
      )}
      {showNotes && game.notes.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontFamily: 'var(--font-label)', letterSpacing: 1 }}>{t('notes')}</div>
          <ul style={{ display: 'grid', gap: 6 }}>
            {game.notes.map((note, i) =>
              note.kind === 'investigation' ? (
                <li key={i}>
                  {t('note_investigation', { r: note.round, name: names[note.targetId!], team: t(`team_${note.team!}` as MsgKey) })}
                </li>
              ) : (
                <li key={i} style={{ gap: 4 }}>
                  {t('note_peek', { r: note.round, cards: '' })}
                  {note.cards!.map((c, j) => (
                    <span key={j} className={`policy-pip ${c}`} />
                  ))}
                </li>
              ),
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export { PolicyCard };
