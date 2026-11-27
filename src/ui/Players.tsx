import { BallotCard, Medallion, Placard } from '../art/cards.tsx';
import { RoleEmblem } from '../art/emblems.tsx';
import type { PlayerGameView } from '../engine/view.ts';
import { useT } from '../i18n.ts';

export function lastVotes(game: PlayerGameView): Record<string, boolean> | null {
  if (game.phase === 'vote') return null;
  for (let i = game.events.length - 1; i >= 0; i--) {
    const e = game.events[i];
    if (e.type === 'vote_result') return e.votes;
  }
  return null;
}

export function PlayerGrid({
  game,
  selectable,
  selected,
  onSelect,
}: {
  game: PlayerGameView;
  selectable: Set<string>;
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const { t } = useT();
  const votes = lastVotes(game);
  const choosing = selectable.size > 0;

  return (
    <div className="players">
      {game.players.map((p) => {
        const isSel = selectable.has(p.id);
        const known = game.knownRoles[p.id];
        const cls = ['player', p.id === game.me ? 'me' : '', !p.alive ? 'dead' : '', isSel ? 'selectable' : '', selected === p.id ? 'selected' : '', choosing && !isSel ? 'disabled' : '']
          .filter(Boolean)
          .join(' ');
        const isPres = p.id === game.presidentId;
        const isChan = p.id === game.chancellorId;
        const isNominee = p.id === game.nomineeId;
        return (
          <button
            key={p.id}
            className={cls}
            onClick={() => isSel && onSelect(p.id)}
            disabled={!isSel}
            aria-pressed={selected === p.id}
            data-testid={`player-${p.name}`}
          >
            {votes && p.id in votes && (
              <span className="vote-chip" aria-label={votes[p.id] ? 'Ja!' : 'Nein!'}>
                <BallotCard ja={votes[p.id]} />
              </span>
            )}
            {known && (
              <span className={`known ${known}`} title={t(`role_${known}`)}>
                <RoleEmblem role={known} size={16} accent="#a3201d" />
              </span>
            )}
            <Medallion name={p.name} size={40} dead={!p.alive} />
            <span className="pname">
              {p.name}
              {p.id === game.me ? ` (${t('you')})` : ''}
            </span>
            {isPres && <Placard kind="president" label={t('president')} />}
            {(isChan || isNominee) && <Placard kind="chancellor" label={t('chancellor')} className={isNominee ? 'nominee' : ''} />}
            <span className="tags">
              {isNominee && <span className="tag">{t('tag_nominee')}</span>}
              {!p.alive && <span className="tag bad">{t('tag_dead')}</span>}
              {p.notShadow && <span className="tag stamp">{t('tag_notShadow')}</span>}
              {p.termLimited && p.alive && <span className="tag">{t('tag_termLimited')}</span>}
              {p.investigated && <span className="tag">{t('tag_investigated')}</span>}
              {game.phase === 'vote' && p.alive && p.hasVoted && <span className="tag good">{t('tag_voted')}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
