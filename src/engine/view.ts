import { boardKind, shadowKnowsOrder, ORDER_BOARDS } from './rules.ts';
import { isEligibleChancellor, isTermLimited, teamOf, vetoUnlocked, legalActions } from './engine.ts';
import type { GameAction, GameEvent, GameState, Phase, Policy, Power, PrivateNote, Role, RoundRecord, Team, WinReason } from './types.ts';

/** What a single player is allowed to know about the game. */
export interface PlayerGameView {
  phase: Phase;
  round: number;
  me: string;
  myRole: Role;
  alive: boolean;
  /** Other players whose role this player knows (from the night phase). */
  knownRoles: Record<string, Role>;
  players: {
    id: string;
    name: string;
    alive: boolean;
    termLimited: boolean;
    eligible: boolean;
    investigated: boolean;
    notShadow: boolean;
    nightReady: boolean;
    hasVoted: boolean;
  }[];
  presidentId: string;
  nomineeId: string | null;
  chancellorId: string | null;
  specialElectionRound: boolean;
  lastElected: { presidentId: string; chancellorId: string } | null;
  republicPolicies: number;
  orderPolicies: number;
  electionTracker: number;
  drawCount: number;
  discardCount: number;
  board: (Power | null)[];
  boardKind: ReturnType<typeof boardKind>;
  vetoUnlocked: boolean;
  vetoRequested: boolean;
  pendingPower: Power | null;
  /** Cards in this player's hand right now (president/chancellor only). */
  hand: Policy[] | null;
  /** Top three cards, visible only to a president using the peek power. */
  peek: Policy[] | null;
  myVote: boolean | null;
  notes: PrivateNote[];
  history: RoundRecord[];
  events: GameEvent[];
  legal: GameAction[];
  winner: Team | null;
  winReason: WinReason | null;
  /** All roles, revealed only when the game is over. */
  revealedRoles: Record<string, Role> | null;
}

export function viewFor(s: GameState, playerId: string): PlayerGameView {
  const myRole = s.roles[playerId];
  const me = s.players.find((p) => p.id === playerId);
  if (!me || !myRole) throw new Error('not_in_game');

  const knownRoles: Record<string, Role> = {};
  if (myRole === 'order' || (myRole === 'shadow' && shadowKnowsOrder(s.players.length))) {
    for (const [id, role] of Object.entries(s.roles)) if (id !== playerId && role !== 'republican') knownRoles[id] = role;
  }

  const over = s.phase === 'game_over';
  const holdsHand =
    (playerId === s.presidentId && s.phase === 'legislative_president') ||
    (playerId === s.chancellorId && (s.phase === 'legislative_chancellor' || s.phase === 'veto_pending')) ||
    (playerId === s.presidentId && s.phase === 'veto_pending');

  // History hides votes of the current, unfinished vote (they are not recorded until complete).
  return {
    phase: s.phase,
    round: s.round,
    me: playerId,
    myRole,
    alive: me.alive,
    knownRoles,
    players: s.players.map((p) => ({
      id: p.id,
      name: p.name,
      alive: p.alive,
      termLimited: s.phase !== 'night' && isTermLimited(s, p.id),
      eligible: s.phase === 'nominate' && isEligibleChancellor(s, p.id),
      investigated: s.investigated.includes(p.id),
      notShadow: s.notShadow.includes(p.id),
      nightReady: s.nightReady.includes(p.id),
      hasVoted: s.phase === 'vote' && p.id in s.votes,
    })),
    presidentId: s.presidentId,
    nomineeId: s.nomineeId,
    chancellorId: s.chancellorId,
    specialElectionRound: s.specialElectionRound,
    lastElected: s.lastElected,
    republicPolicies: s.republicPolicies,
    orderPolicies: s.orderPolicies,
    electionTracker: s.electionTracker,
    drawCount: s.drawPile.length,
    discardCount: s.discardPile.length,
    board: ORDER_BOARDS[boardKind(s.players.length)],
    boardKind: boardKind(s.players.length),
    vetoUnlocked: vetoUnlocked(s),
    vetoRequested: s.vetoRequested,
    pendingPower: s.pendingPower,
    hand: holdsHand ? s.hand.slice() : null,
    peek: s.phase === 'executive' && s.pendingPower === 'peek' && playerId === s.presidentId ? s.drawPile.slice(0, 3) : null,
    myVote: s.phase === 'vote' && playerId in s.votes ? s.votes[playerId] : null,
    notes: s.notes[playerId] ?? [],
    history: s.history,
    events: s.events,
    legal: legalActions(s, playerId),
    winner: s.winner,
    winReason: s.winReason,
    revealedRoles: over ? { ...s.roles } : null,
  };
}

export { teamOf };
