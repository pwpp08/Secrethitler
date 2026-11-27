// Core types for the Shadow Chancellor rules engine.
// This module is pure TypeScript with no runtime dependencies, so it can run
// in the browser, in Node, and in a Deno (Supabase Edge) runtime.

export type Team = 'republic' | 'order';
export type Role = 'republican' | 'order' | 'shadow';
export type Policy = 'R' | 'O'; // Republic decree / Order decree
export type Power = 'investigate' | 'peek' | 'special_election' | 'execute';

export type Phase =
  | 'night' // everyone opens their envelope and confirms
  | 'nominate' // president nominates a chancellor
  | 'vote' // everyone alive votes Ja!/Nein!
  | 'legislative_president' // president discards 1 of 3
  | 'legislative_chancellor' // chancellor enacts 1 of 2 (or requests veto)
  | 'veto_pending' // president answers the veto request
  | 'executive' // president uses a power
  | 'game_over';

export type WinReason =
  | 'republic_policies' // 5 Republic decrees
  | 'shadow_executed' // the Shadow was executed
  | 'order_policies' // 6 Order decrees
  | 'shadow_elected'; // the Shadow elected chancellor after 3 Order decrees

export interface GamePlayer {
  id: string;
  name: string;
  alive: boolean;
}

export interface PrivateNote {
  kind: 'investigation' | 'peek';
  round: number;
  targetId?: string;
  team?: Team; // investigation result (party membership)
  cards?: Policy[]; // peek result
}

export interface RoundRecord {
  round: number;
  presidentId: string;
  chancellorId: string | null;
  specialElection: boolean;
  votes: Record<string, boolean> | null;
  elected: boolean;
  enacted: Policy | null;
  chaos: boolean;
  vetoed: boolean;
  power: Power | null;
  powerTargetId: string | null;
}

export interface GameState {
  version: 1;
  phase: Phase;
  round: number;
  players: GamePlayer[]; // seat order (clockwise)
  roles: Record<string, Role>;
  nightReady: string[];

  drawPile: Policy[];
  discardPile: Policy[];
  republicPolicies: number;
  orderPolicies: number;
  electionTracker: number;

  presidentId: string;
  regularPresidentId: string; // last president in the regular rotation
  nextSpecialPresidentId: string | null;
  specialElectionRound: boolean;
  nomineeId: string | null;
  chancellorId: string | null;
  lastElected: { presidentId: string; chancellorId: string } | null;

  votes: Record<string, boolean>;
  hand: Policy[]; // cards in the current legislative session
  vetoRequested: boolean;
  pendingPower: Power | null;

  investigated: string[];
  notShadow: string[]; // elected chancellors proven not to be the Shadow
  notes: Record<string, PrivateNote[]>;

  history: RoundRecord[];
  /** Incremented on public events so clients can animate each one once. */
  eventSeq: number;
  events: GameEvent[]; // most recent public events (trimmed)

  winner: Team | null;
  winReason: WinReason | null;
}

export type GameEvent =
  | { seq: number; type: 'vote_result'; votes: Record<string, boolean>; elected: boolean; presidentId: string; chancellorId: string }
  | { seq: number; type: 'enacted'; policy: Policy; chaos: boolean }
  | { seq: number; type: 'vetoed' }
  | { seq: number; type: 'executed'; targetId: string }
  | { seq: number; type: 'investigated'; presidentId: string; targetId: string }
  | { seq: number; type: 'peeked'; presidentId: string }
  | { seq: number; type: 'special_election'; presidentId: string; targetId: string }
  | { seq: number; type: 'reshuffled' };

export type GameAction =
  | { type: 'night_ready' }
  | { type: 'nominate'; targetId: string }
  | { type: 'vote'; ja: boolean }
  | { type: 'president_discard'; index: number }
  | { type: 'chancellor_enact'; index: number }
  | { type: 'request_veto' }
  | { type: 'veto_response'; agree: boolean }
  | { type: 'investigate'; targetId: string }
  | { type: 'peek_done' }
  | { type: 'special_election'; targetId: string }
  | { type: 'execute'; targetId: string };

export class GameError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

/** A random source returning a float in [0, 1). */
export type Rng = () => number;
