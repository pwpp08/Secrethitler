import { describe, expect, it } from 'vitest';
import { seededRng } from '../src/engine/rng.ts';
import { applyRoomAction, createRoom, joinRoom, roomViewFor, type Room } from '../src/engine/room.ts';

const rng = seededRng(5);

function roomWith(n: number): Room {
  let r = createRoom('ABCD', 'k0', 'Host', rng);
  for (let i = 1; i < n; i++) r = joinRoom(r, `k${i}`, `P${i}`, rng);
  return r;
}

describe('rooms', () => {
  it('joins, rejoins by key, and rejects duplicate names', () => {
    let r = roomWith(3);
    expect(r.players).toHaveLength(3);
    expect(joinRoom(r, 'k1', 'Whatever', rng)).toBe(r); // same device rejoins
    expect(() => joinRoom(r, 'k9', 'p1', rng)).toThrow('name_taken');
    r = joinRoom(r, 'k9', 'Zed', rng);
    expect(r.players.map((p) => p.name)).toEqual(['Host', 'P1', 'P2', 'Zed']);
  });

  it('caps rooms at 10 players and needs 5 to start', () => {
    const r = roomWith(10);
    expect(() => joinRoom(r, 'kx', 'Eleven', rng)).toThrow('room_full');
    expect(() => applyRoomAction(roomWith(4), 'k0', { type: 'start' }, rng)).toThrow('not_enough_players');
  });

  it('only the host can start, kick and reorder', () => {
    const r = roomWith(5);
    expect(() => applyRoomAction(r, 'k1', { type: 'start' }, rng)).toThrow('host_only');
    const kicked = applyRoomAction(r, 'k0', { type: 'kick', playerId: r.players[2].id }, rng);
    expect(kicked.players).toHaveLength(4);
    const moved = applyRoomAction(r, 'k0', { type: 'move', playerId: r.players[1].id, dir: 1 }, rng);
    expect(moved.players.map((p) => p.name)).toEqual(['Host', 'P2', 'P1', 'P3', 'P4']);
    const wrapped = applyRoomAction(r, 'k0', { type: 'move', playerId: r.players[0].id, dir: -1 }, rng);
    expect(wrapped.players.map((p) => p.name)).toEqual(['P1', 'P2', 'P3', 'P4', 'Host']);
    const wrappedDown = applyRoomAction(r, 'k0', { type: 'move', playerId: r.players[4].id, dir: 1 }, rng);
    expect(wrappedDown.players.map((p) => p.name)).toEqual(['P4', 'Host', 'P1', 'P2', 'P3']);
  });

  it('views never contain other players’ keys or roles', () => {
    const r = applyRoomAction(roomWith(6), 'k0', { type: 'start' }, rng);
    for (let i = 0; i < 6; i++) {
      const v = roomViewFor(r, `k${i}`);
      const json = JSON.stringify(v);
      for (let j = 0; j < 6; j++) expect(json).not.toContain(`"k${j}"`);
      expect(v.game!.revealedRoles).toBeNull();
      expect(json).not.toContain('drawPile');
      const myRole = v.game!.myRole;
      // Republicans learn nothing about anyone.
      if (myRole === 'republican') expect(v.game!.knownRoles).toEqual({});
    }
  });

  it('players joining mid-game spectate and are dealt into the next game', () => {
    let r = applyRoomAction(roomWith(5), 'k0', { type: 'start' }, rng);
    r = joinRoom(r, 'late', 'Late', rng);
    const v = roomViewFor(r, 'late');
    expect(v.spectating).toBe(true);
    expect(v.game).toBeNull();
    expect(() => applyRoomAction(r, 'k0', { type: 'start' }, rng)).toThrow('already_started');
    r = { ...r, game: { ...r.game!, phase: 'game_over' } };
    r = applyRoomAction(r, 'k0', { type: 'start' }, rng);
    expect(r.game!.players).toHaveLength(6);
    expect(r.gameNo).toBe(2);
  });

  it('host leaving hands the room to the next player', () => {
    const r = applyRoomAction(roomWith(3), 'k0', { type: 'leave' }, rng);
    expect(r.hostId).toBe(r.players[0].id);
    expect(r.players[0].name).toBe('P1');
  });
});
