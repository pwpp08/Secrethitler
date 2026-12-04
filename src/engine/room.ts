// Room management shared by every backend (Node WebSocket server and the
// Supabase Edge Function). A room wraps the lobby and the current game.
// Players are identified by an opaque `key` that only their device knows
// (a random secret for the WebSocket server, the auth user id on Supabase).

import { createGame, applyAction } from './engine.ts';
import { MAX_PLAYERS, MIN_PLAYERS } from './rules.ts';
import { GameError, type GameAction, type GameState, type Rng } from './types.ts';
import { viewFor, type PlayerGameView } from './view.ts';

export interface RoomPlayer {
  id: string;
  name: string;
  key: string;
}

export interface Room {
  code: string;
  hostId: string;
  players: RoomPlayer[];
  /** Players who join while a game runs spectate it and are dealt into the next one. */
  game: GameState | null;
  createdAt: number;
  updatedAt: number;
  rev: number;
  gameNo: number;
}

export type RoomAction =
  | { type: 'start' }
  | { type: 'kick'; playerId: string }
  | { type: 'leave' }
  | { type: 'rename'; name: string }
  | { type: 'move'; playerId: string; dir: -1 | 1 }
  | { type: 'back_to_lobby' }
  | { type: 'game'; action: GameAction };

export interface RoomView {
  code: string;
  me: string;
  hostId: string;
  players: { id: string; name: string; inGame: boolean }[];
  rev: number;
  gameNo: number;
  game: PlayerGameView | null;
  /** True when this player joined while a game was running and is spectating. */
  spectating: boolean;
}

/**
 * A room nobody has acted in for this long is over: every backend forgets it
 * and sends its phones back to the start screen. Without this, a phone kept
 * rejoining an abandoned room (a test game a few days old) on every launch.
 */
export const ROOM_IDLE_MS = 10 * 60 * 1000;

export function isRoomIdle(room: Room, now = Date.now()): boolean {
  return now - room.updatedAt > ROOM_IDLE_MS;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I/O to avoid confusion

export function makeRoomCode(rng: Rng): string {
  let c = '';
  for (let i = 0; i < 4; i++) c += CODE_ALPHABET[Math.floor(rng() * CODE_ALPHABET.length)];
  return c;
}

export function normalizeCode(code: string): string {
  return (code || '').trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
}

export function cleanName(name: string): string {
  const n = (name || '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (!n) throw new GameError('name_required');
  return n;
}

function newPlayerId(rng: Rng): string {
  let s = 'p';
  for (let i = 0; i < 8; i++) s += Math.floor(rng() * 36).toString(36);
  return s;
}

export function createRoom(code: string, key: string, name: string, rng: Rng, now = Date.now()): Room {
  const id = newPlayerId(rng);
  return {
    code,
    hostId: id,
    players: [{ id, name: cleanName(name), key }],
    game: null,
    createdAt: now,
    updatedAt: now,
    rev: 1,
    gameNo: 0,
  };
}

export function findPlayerByKey(room: Room, key: string): RoomPlayer | undefined {
  return room.players.find((p) => p.key === key);
}

/** Joins (or re-joins, if the key is already seated) a room. */
export function joinRoom(room: Room, key: string, name: string, rng: Rng, now = Date.now()): Room {
  const existing = findPlayerByKey(room, key);
  if (existing) return room;
  const clean = cleanName(name);
  if (room.players.length >= MAX_PLAYERS) throw new GameError('room_full');
  if (room.players.some((p) => p.name.toLowerCase() === clean.toLowerCase())) throw new GameError('name_taken');
  const r = structuredClone(room);
  r.players.push({ id: newPlayerId(rng), name: clean, key });
  r.updatedAt = now;
  r.rev += 1;
  return r;
}

export function applyRoomAction(room: Room, key: string, action: RoomAction, rng: Rng, now = Date.now()): Room {
  const me = findPlayerByKey(room, key);
  if (!me) throw new GameError('not_in_room');
  const isHost = me.id === room.hostId;
  const inGame = room.game && room.game.phase !== 'game_over';
  let r = structuredClone(room);

  switch (action.type) {
    case 'start': {
      if (!isHost) throw new GameError('host_only');
      if (inGame) throw new GameError('already_started');
      if (r.players.length < MIN_PLAYERS) throw new GameError('not_enough_players');
      if (r.players.length > MAX_PLAYERS) throw new GameError('room_full');
      r.game = createGame(r.players.map((p) => ({ id: p.id, name: p.name })), rng);
      r.gameNo += 1;
      break;
    }
    case 'kick': {
      if (!isHost) throw new GameError('host_only');
      if (inGame) throw new GameError('already_started');
      if (action.playerId === me.id) throw new GameError('invalid_target');
      r.players = r.players.filter((p) => p.id !== action.playerId);
      break;
    }
    case 'leave': {
      if (inGame && r.game!.players.some((p) => p.id === me.id)) throw new GameError('already_started');
      r.players = r.players.filter((p) => p.id !== me.id);
      if (r.hostId === me.id && r.players.length) r.hostId = r.players[0].id;
      break;
    }
    case 'rename': {
      if (inGame) throw new GameError('already_started');
      const clean = cleanName(action.name);
      if (r.players.some((p) => p.id !== me.id && p.name.toLowerCase() === clean.toLowerCase())) throw new GameError('name_taken');
      r.players.find((p) => p.id === me.id)!.name = clean;
      break;
    }
    case 'move': {
      // Seat order matters (presidency passes clockwise), so the host can arrange seats.
      if (!isHost) throw new GameError('host_only');
      if (inGame) throw new GameError('already_started');
      const i = r.players.findIndex((p) => p.id === action.playerId);
      const n = r.players.length;
      if (i < 0 || n < 2) break;
      const j = i + action.dir;
      if (j < 0 || j >= n) {
        // Past either end: wrap around (the top player moved up goes to the bottom, and vice versa).
        const [p] = r.players.splice(i, 1);
        if (j < 0) r.players.push(p);
        else r.players.unshift(p);
      } else [r.players[i], r.players[j]] = [r.players[j], r.players[i]];
      break;
    }
    case 'back_to_lobby': {
      if (!isHost) throw new GameError('host_only');
      if (inGame) throw new GameError('already_started');
      r.game = null;
      break;
    }
    case 'game': {
      if (!r.game) throw new GameError('no_game');
      r = { ...r, game: applyAction(r.game, me.id, action.action, rng) };
      break;
    }
    default:
      throw new GameError('unknown_action');
  }
  r.updatedAt = now;
  r.rev += 1;
  return r;
}

export function roomViewFor(room: Room, key: string): RoomView {
  const me = findPlayerByKey(room, key);
  if (!me) throw new GameError('not_in_room');
  const g = room.game;
  const inGame = (id: string) => !!g && g.players.some((p) => p.id === id);
  return {
    code: room.code,
    me: me.id,
    hostId: room.hostId,
    players: room.players.map((p) => ({ id: p.id, name: p.name, inGame: inGame(p.id) })),
    rev: room.rev,
    gameNo: room.gameNo,
    game: g && inGame(me.id) ? viewFor(g, me.id) : null,
    spectating: !!g && !inGame(me.id),
  };
}
