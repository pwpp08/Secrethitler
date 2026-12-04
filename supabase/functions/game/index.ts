// Supabase Edge Function: the authoritative game server.
// Deploy with `npm run sync:supabase && supabase functions deploy game`.
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  applyRoomAction,
  createRoom,
  findPlayerByKey,
  isRoomIdle,
  joinRoom,
  ROOM_IDLE_MS,
  makeRoomCode,
  normalizeCode,
  roomViewFor,
  type Room,
} from '../_shared/engine/room.ts';
import { cryptoRng } from '../_shared/engine/rng.ts';
import { GameError } from '../_shared/engine/types.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false },
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json' } });
}

async function loadRoom(code: string): Promise<Room> {
  const { data, error } = await admin.from('rooms').select('state').eq('code', code).maybeSingle();
  if (error) throw error;
  if (!data) throw new GameError('room_not_found');
  const room = data.state as Room;
  if (isRoomIdle(room)) {
    // Over: forget it. Its player_views rows go with it (on delete cascade).
    await admin.from('rooms').delete().eq('code', code);
    throw new GameError('room_not_found');
  }
  return room;
}

/** Forget every room idle past ROOM_IDLE_MS (run on each create). */
async function sweepIdleRooms() {
  const cutoff = new Date(Date.now() - ROOM_IDLE_MS).toISOString();
  const { error } = await admin.from('rooms').delete().lt('updated_at', cutoff);
  if (error) console.error('sweep failed', error);
}

/** Optimistic-concurrency save: only succeeds if nobody else saved in between. */
async function saveRoom(prev: Room, next: Room): Promise<boolean> {
  const { data, error } = await admin
    .from('rooms')
    .update({ state: next, rev: next.rev, updated_at: new Date().toISOString() })
    .eq('code', next.code)
    .eq('rev', prev.rev)
    .select('code');
  if (error) throw error;
  return (data?.length ?? 0) > 0;
}

async function publishViews(room: Room, removedKeys: string[] = []) {
  const rows = room.players.map((p) => ({
    room_code: room.code,
    user_id: p.key,
    view: roomViewFor(room, p.key),
    updated_at: new Date().toISOString(),
  }));
  for (const key of removedKeys) rows.push({ room_code: room.code, user_id: key, view: null as never, updated_at: new Date().toISOString() });
  if (rows.length) {
    const { error } = await admin.from('player_views').upsert(rows, { onConflict: 'room_code,user_id' });
    if (error) throw error;
  }
}

async function mutate(code: string, fn: (room: Room) => Room) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const room = await loadRoom(code);
    const next = fn(room);
    if (next === room) {
      await publishViews(room);
      return room;
    }
    if (await saveRoom(room, next)) {
      const removed = room.players.filter((p) => !next.players.some((q) => q.key === p.key)).map((p) => p.key);
      await publishViews(next, removed);
      return next;
    }
    await new Promise((r) => setTimeout(r, 30 + Math.random() * 60));
  }
  throw new GameError('busy');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const jwt = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: auth } = await admin.auth.getUser(jwt);
    if (!auth?.user) return json({ code: 'unauthorized' }, 401);
    const key = auth.user.id;
    const body = await req.json();

    switch (body.op) {
      case 'create': {
        await sweepIdleRooms();
        for (let i = 0; i < 10; i++) {
          const code = makeRoomCode(cryptoRng);
          const room = createRoom(code, key, String(body.name ?? ''), cryptoRng);
          const { error } = await admin.from('rooms').insert({ code, state: room, rev: room.rev });
          if (error?.code === '23505') continue; // code collision
          if (error) throw error;
          await publishViews(room);
          return json({ code });
        }
        throw new GameError('busy');
      }
      case 'join': {
        const code = normalizeCode(body.code);
        await mutate(code, (room) => joinRoom(room, key, String(body.name ?? ''), cryptoRng));
        return json({ code });
      }
      case 'resume': {
        const code = normalizeCode(body.code);
        const room = await loadRoom(code);
        if (!findPlayerByKey(room, key)) throw new GameError('not_in_room');
        await publishViews(room);
        return json({ code });
      }
      case 'act': {
        const code = normalizeCode(body.code);
        await mutate(code, (room) => applyRoomAction(room, key, body.action, cryptoRng));
        return json({ ok: true });
      }
      default:
        throw new GameError('bad_request');
    }
  } catch (e) {
    if (e instanceof GameError) return json({ code: e.code }, 400);
    console.error(e);
    return json({ code: 'server_error' }, 500);
  }
});
