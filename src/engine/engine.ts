import {
  DECK,
  ORDER_TO_WIN,
  REPUBLIC_TO_WIN,
  SHADOW_DANGER,
  TRACKER_CHAOS,
  VETO_UNLOCK,
  MAX_PLAYERS,
  MIN_PLAYERS,
  powerForSlot,
  roleDistribution,
} from './rules.ts';
import {
  GameError,
  type GameAction,
  type GameEvent,
  type GameState,
  type Policy,
  type Rng,
  type Role,
  type RoundRecord,
  type Team,
  type WinReason,
} from './types.ts';

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

const MAX_EVENTS = 12;

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function teamOf(role: Role): Team {
  return role === 'republican' ? 'republic' : 'order';
}

export function createGame(players: { id: string; name: string }[], rng: Rng): GameState {
  if (players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) throw new GameError('bad_player_count');
  const ids = new Set(players.map((p) => p.id));
  if (ids.size !== players.length) throw new GameError('duplicate_player');

  const roles = shuffle(roleDistribution(players.length), rng);
  const deck = shuffle<Policy>([...Array<Policy>(DECK.R).fill('R'), ...Array<Policy>(DECK.O).fill('O')], rng);
  const first = players[Math.floor(rng() * players.length)].id;

  return {
    version: 1,
    phase: 'night',
    round: 0,
    players: players.map((p) => ({ id: p.id, name: p.name, alive: true })),
    roles: Object.fromEntries(players.map((p, i) => [p.id, roles[i]])),
    nightReady: [],
    drawPile: deck,
    discardPile: [],
    republicPolicies: 0,
    orderPolicies: 0,
    electionTracker: 0,
    presidentId: first,
    regularPresidentId: first,
    nextSpecialPresidentId: null,
    specialElectionRound: false,
    nomineeId: null,
    chancellorId: null,
    lastElected: null,
    votes: {},
    hand: [],
    vetoRequested: false,
    pendingPower: null,
    investigated: [],
    notShadow: [],
    notes: {},
    history: [],
    eventSeq: 0,
    events: [],
    winner: null,
    winReason: null,
  };
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export function alivePlayers(s: GameState) {
  return s.players.filter((p) => p.alive);
}

export function isAlive(s: GameState, id: string): boolean {
  return s.players.some((p) => p.id === id && p.alive);
}

/** Next living player clockwise after `id` (id itself may be dead). */
export function nextAliveAfter(s: GameState, id: string): string {
  const idx = s.players.findIndex((p) => p.id === id);
  for (let step = 1; step <= s.players.length; step++) {
    const p = s.players[(idx + step) % s.players.length];
    if (p.alive) return p.id;
  }
  throw new GameError('no_alive_players');
}

/** Is this player term-limited from being nominated chancellor this round? */
export function isTermLimited(s: GameState, id: string): boolean {
  if (!s.lastElected) return false;
  if (id === s.lastElected.chancellorId) return true;
  // With only five players left alive, only the last chancellor is term-limited.
  return alivePlayers(s).length > 5 && id === s.lastElected.presidentId;
}

export function isEligibleChancellor(s: GameState, id: string): boolean {
  return isAlive(s, id) && id !== s.presidentId && !isTermLimited(s, id);
}

export function vetoUnlocked(s: GameState): boolean {
  return s.orderPolicies >= VETO_UNLOCK;
}

/** Every action `playerId` may legally take right now (used by tests, bots and UI hints). */
export function legalActions(s: GameState, playerId: string): GameAction[] {
  const alive = isAlive(s, playerId);
  const out: GameAction[] = [];
  switch (s.phase) {
    case 'night':
      if (!s.nightReady.includes(playerId)) out.push({ type: 'night_ready' });
      break;
    case 'nominate':
      if (playerId === s.presidentId)
        for (const p of s.players) if (isEligibleChancellor(s, p.id)) out.push({ type: 'nominate', targetId: p.id });
      break;
    case 'vote':
      if (alive) out.push({ type: 'vote', ja: true }, { type: 'vote', ja: false });
      break;
    case 'legislative_president':
      if (playerId === s.presidentId) s.hand.forEach((_, index) => out.push({ type: 'president_discard', index }));
      break;
    case 'legislative_chancellor':
      if (playerId === s.chancellorId) {
        s.hand.forEach((_, index) => out.push({ type: 'chancellor_enact', index }));
        if (vetoUnlocked(s) && !s.vetoRequested) out.push({ type: 'request_veto' });
      }
      break;
    case 'veto_pending':
      if (playerId === s.presidentId) out.push({ type: 'veto_response', agree: true }, { type: 'veto_response', agree: false });
      break;
    case 'executive':
      if (playerId !== s.presidentId) break;
      if (s.pendingPower === 'peek') out.push({ type: 'peek_done' });
      else
        for (const p of s.players) {
          if (!p.alive || p.id === playerId) continue;
          if (s.pendingPower === 'investigate' && !s.investigated.includes(p.id)) out.push({ type: 'investigate', targetId: p.id });
          if (s.pendingPower === 'special_election') out.push({ type: 'special_election', targetId: p.id });
          if (s.pendingPower === 'execute') out.push({ type: 'execute', targetId: p.id });
        }
      break;
    case 'game_over':
      break;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Transitions
// ---------------------------------------------------------------------------

function emit(s: GameState, ev: DistributiveOmit<GameEvent, 'seq'>) {
  s.eventSeq += 1;
  s.events.push({ ...ev, seq: s.eventSeq } as GameEvent);
  if (s.events.length > MAX_EVENTS) s.events.splice(0, s.events.length - MAX_EVENTS);
}

function currentRecord(s: GameState): RoundRecord {
  return s.history[s.history.length - 1];
}

function beginRound(s: GameState, presidentId: string, special: boolean) {
  s.round += 1;
  s.phase = 'nominate';
  s.presidentId = presidentId;
  s.specialElectionRound = special;
  s.nomineeId = null;
  s.chancellorId = null;
  s.votes = {};
  s.hand = [];
  s.vetoRequested = false;
  s.pendingPower = null;
  s.history.push({
    round: s.round,
    presidentId,
    chancellorId: null,
    specialElection: special,
    votes: null,
    elected: false,
    enacted: null,
    chaos: false,
    vetoed: false,
    power: null,
    powerTargetId: null,
  });
}

function advancePresidency(s: GameState) {
  if (s.nextSpecialPresidentId) {
    const id = s.nextSpecialPresidentId;
    s.nextSpecialPresidentId = null;
    beginRound(s, id, true);
    return;
  }
  const next = nextAliveAfter(s, s.regularPresidentId);
  s.regularPresidentId = next;
  beginRound(s, next, false);
}

function endGame(s: GameState, winner: Team, reason: WinReason) {
  s.phase = 'game_over';
  s.winner = winner;
  s.winReason = reason;
  s.pendingPower = null;
  s.hand = [];
}

function ensureDeck(s: GameState, rng: Rng) {
  if (s.drawPile.length < 3) {
    s.drawPile = shuffle([...s.drawPile, ...s.discardPile], rng);
    s.discardPile = [];
    emit(s, { type: 'reshuffled' });
  }
}

/** Places a policy on its board. Returns true if this ended the game. */
function placePolicy(s: GameState, policy: Policy, chaos: boolean): boolean {
  s.electionTracker = 0;
  if (policy === 'R') s.republicPolicies += 1;
  else s.orderPolicies += 1;
  const rec = currentRecord(s);
  rec.enacted = policy;
  rec.chaos = chaos;
  emit(s, { type: 'enacted', policy, chaos });
  if (s.republicPolicies >= REPUBLIC_TO_WIN) {
    endGame(s, 'republic', 'republic_policies');
    return true;
  }
  if (s.orderPolicies >= ORDER_TO_WIN) {
    endGame(s, 'order', 'order_policies');
    return true;
  }
  return false;
}

function failGovernment(s: GameState, rng: Rng) {
  s.electionTracker += 1;
  if (s.electionTracker >= TRACKER_CHAOS) {
    // The nation is thrown into chaos: the top decree is enacted, powers are
    // ignored and term limits are forgotten.
    const policy = s.drawPile.shift()!;
    s.lastElected = null;
    if (placePolicy(s, policy, true)) return;
    ensureDeck(s, rng);
  }
  advancePresidency(s);
}

function requirePhase(s: GameState, ...phases: GameState['phase'][]) {
  if (!phases.includes(s.phase)) throw new GameError('wrong_phase');
}

function requireActor(actorId: string, expected: string | null) {
  if (actorId !== expected) throw new GameError('not_your_turn');
}

function requireTarget(s: GameState, actorId: string, targetId: string) {
  if (!isAlive(s, targetId)) throw new GameError('invalid_target');
  if (targetId === actorId) throw new GameError('invalid_target');
}

export function applyAction(state: GameState, actorId: string, action: GameAction, rng: Rng): GameState {
  if (!state.players.some((p) => p.id === actorId)) throw new GameError('not_in_game');
  const s: GameState = structuredClone(state);
  if (s.phase !== 'night' && !isAlive(s, actorId)) throw new GameError('you_are_dead');

  switch (action.type) {
    case 'night_ready': {
      requirePhase(s, 'night');
      if (!s.nightReady.includes(actorId)) s.nightReady.push(actorId);
      if (s.nightReady.length === s.players.length) beginRound(s, s.regularPresidentId, false);
      break;
    }

    case 'nominate': {
      requirePhase(s, 'nominate');
      requireActor(actorId, s.presidentId);
      if (!isEligibleChancellor(s, action.targetId)) throw new GameError('ineligible');
      s.nomineeId = action.targetId;
      s.votes = {};
      currentRecord(s).chancellorId = action.targetId;
      s.phase = 'vote';
      break;
    }

    case 'vote': {
      requirePhase(s, 'vote');
      s.votes[actorId] = !!action.ja;
      const alive = alivePlayers(s);
      if (alive.every((p) => p.id in s.votes)) {
        const ja = alive.filter((p) => s.votes[p.id]).length;
        const elected = ja > alive.length / 2;
        const votes = { ...s.votes };
        const rec = currentRecord(s);
        rec.votes = votes;
        rec.elected = elected;
        emit(s, { type: 'vote_result', votes, elected, presidentId: s.presidentId, chancellorId: s.nomineeId! });
        if (!elected) {
          s.nomineeId = null;
          failGovernment(s, rng);
          break;
        }
        s.chancellorId = s.nomineeId;
        s.nomineeId = null;
        s.lastElected = { presidentId: s.presidentId, chancellorId: s.chancellorId! };
        if (s.orderPolicies >= SHADOW_DANGER) {
          if (s.roles[s.chancellorId!] === 'shadow') {
            endGame(s, 'order', 'shadow_elected');
            break;
          }
          if (!s.notShadow.includes(s.chancellorId!)) s.notShadow.push(s.chancellorId!);
        }
        s.hand = s.drawPile.splice(0, 3);
        s.phase = 'legislative_president';
      }
      break;
    }

    case 'president_discard': {
      requirePhase(s, 'legislative_president');
      requireActor(actorId, s.presidentId);
      if (!(action.index >= 0 && action.index < s.hand.length)) throw new GameError('invalid_card');
      const [card] = s.hand.splice(action.index, 1);
      s.discardPile.push(card);
      s.phase = 'legislative_chancellor';
      break;
    }

    case 'chancellor_enact': {
      requirePhase(s, 'legislative_chancellor');
      requireActor(actorId, s.chancellorId);
      if (!(action.index >= 0 && action.index < s.hand.length)) throw new GameError('invalid_card');
      const [policy] = s.hand.splice(action.index, 1);
      s.discardPile.push(...s.hand);
      s.hand = [];
      if (placePolicy(s, policy, false)) break;
      ensureDeck(s, rng);
      const power = policy === 'O' ? powerForSlot(s.players.length, s.orderPolicies) : null;
      if (power) {
        s.pendingPower = power;
        currentRecord(s).power = power;
        s.phase = 'executive';
      } else {
        advancePresidency(s);
      }
      break;
    }

    case 'request_veto': {
      requirePhase(s, 'legislative_chancellor');
      requireActor(actorId, s.chancellorId);
      if (!vetoUnlocked(s)) throw new GameError('veto_locked');
      if (s.vetoRequested) throw new GameError('veto_already_requested');
      s.vetoRequested = true;
      s.phase = 'veto_pending';
      break;
    }

    case 'veto_response': {
      requirePhase(s, 'veto_pending');
      requireActor(actorId, s.presidentId);
      if (action.agree) {
        s.discardPile.push(...s.hand);
        s.hand = [];
        currentRecord(s).vetoed = true;
        emit(s, { type: 'vetoed' });
        ensureDeck(s, rng);
        failGovernment(s, rng);
      } else {
        s.phase = 'legislative_chancellor';
      }
      break;
    }

    case 'investigate': {
      requirePhase(s, 'executive');
      requireActor(actorId, s.presidentId);
      if (s.pendingPower !== 'investigate') throw new GameError('wrong_power');
      requireTarget(s, actorId, action.targetId);
      if (s.investigated.includes(action.targetId)) throw new GameError('already_investigated');
      s.investigated.push(action.targetId);
      (s.notes[actorId] ??= []).push({
        kind: 'investigation',
        round: s.round,
        targetId: action.targetId,
        team: teamOf(s.roles[action.targetId]),
      });
      currentRecord(s).powerTargetId = action.targetId;
      emit(s, { type: 'investigated', presidentId: actorId, targetId: action.targetId });
      advancePresidency(s);
      break;
    }

    case 'peek_done': {
      requirePhase(s, 'executive');
      requireActor(actorId, s.presidentId);
      if (s.pendingPower !== 'peek') throw new GameError('wrong_power');
      (s.notes[actorId] ??= []).push({ kind: 'peek', round: s.round, cards: s.drawPile.slice(0, 3) });
      emit(s, { type: 'peeked', presidentId: actorId });
      advancePresidency(s);
      break;
    }

    case 'special_election': {
      requirePhase(s, 'executive');
      requireActor(actorId, s.presidentId);
      if (s.pendingPower !== 'special_election') throw new GameError('wrong_power');
      requireTarget(s, actorId, action.targetId);
      s.nextSpecialPresidentId = action.targetId;
      currentRecord(s).powerTargetId = action.targetId;
      emit(s, { type: 'special_election', presidentId: actorId, targetId: action.targetId });
      advancePresidency(s);
      break;
    }

    case 'execute': {
      requirePhase(s, 'executive');
      requireActor(actorId, s.presidentId);
      if (s.pendingPower !== 'execute') throw new GameError('wrong_power');
      requireTarget(s, actorId, action.targetId);
      s.players.find((p) => p.id === action.targetId)!.alive = false;
      currentRecord(s).powerTargetId = action.targetId;
      emit(s, { type: 'executed', targetId: action.targetId });
      if (s.roles[action.targetId] === 'shadow') {
        endGame(s, 'republic', 'shadow_executed');
        break;
      }
      advancePresidency(s);
      break;
    }

    default:
      throw new GameError('unknown_action');
  }
  return s;
}
