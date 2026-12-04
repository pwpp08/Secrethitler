import { describe, expect, it } from 'vitest';
import { createRoom, isRoomIdle, ROOM_IDLE_MS } from '../src/engine/room.ts';

describe('idle rooms', () => {
  const rng = () => 0.5;
  it('a room acted in recently is live; one quiet past the limit is over', () => {
    const room = createRoom('ABCD', 'k', 'Vince', rng, 1_000_000);
    expect(isRoomIdle(room, 1_000_000 + ROOM_IDLE_MS - 1)).toBe(false);
    expect(isRoomIdle(room, 1_000_000 + ROOM_IDLE_MS + 1)).toBe(true);
  });
});
