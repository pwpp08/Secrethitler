import type { Power, Role } from './types.ts';

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 10;
export const REPUBLIC_TO_WIN = 5;
export const ORDER_TO_WIN = 6;
export const VETO_UNLOCK = 5;
export const SHADOW_DANGER = 3; // Order decrees after which electing the Shadow wins
export const TRACKER_CHAOS = 3;
export const DECK = { R: 6, O: 11 } as const;

/** Number of plain Order members (not counting the Shadow) per player count. */
export function orderMemberCount(players: number): number {
  if (players <= 6) return 1;
  if (players <= 8) return 2;
  return 3;
}

export function roleDistribution(players: number): Role[] {
  if (players < MIN_PLAYERS || players > MAX_PLAYERS) throw new Error('bad_player_count');
  const order = orderMemberCount(players);
  const republicans = players - order - 1;
  return [
    ...Array<Role>(republicans).fill('republican'),
    ...Array<Role>(order).fill('order'),
    'shadow',
  ];
}

/** Does the Shadow learn who the Order members are? (only in 5–6 player games) */
export function shadowKnowsOrder(players: number): boolean {
  return players <= 6;
}

export type BoardKind = 'small' | 'medium' | 'large';

export function boardKind(players: number): BoardKind {
  if (players <= 6) return 'small';
  if (players <= 8) return 'medium';
  return 'large';
}

/**
 * Presidential power for each Order decree slot (index 0 = first decree).
 * The sixth slot is the Order victory and has no power.
 */
export const ORDER_BOARDS: Record<BoardKind, (Power | null)[]> = {
  small: [null, null, 'peek', 'execute', 'execute', null],
  medium: [null, 'investigate', 'special_election', 'execute', 'execute', null],
  large: ['investigate', 'investigate', 'special_election', 'execute', 'execute', null],
};

export function powerForSlot(players: number, orderPolicies: number): Power | null {
  return ORDER_BOARDS[boardKind(players)][orderPolicies - 1] ?? null;
}
