import { useCallback, useEffect, useRef, useState } from 'react';
import { ROOM_IDLE_MS, type RoomAction, type RoomView } from '../engine/room.ts';
import type { GameAction } from '../engine/types.ts';
import { storage, type Backend, type ConnStatus } from './backend.ts';
import { WsBackend } from './ws-backend.ts';

/** Supabase when configured at build time, otherwise the bundled WebSocket server. */
async function makeBackend(): Promise<Backend> {
  // VITE_* when set by hand; NEXT_PUBLIC_* when set by the Vercel ↔ Supabase integration.
  const env = import.meta.env;
  const url = (env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL) as string | undefined;
  const key = (env.VITE_SUPABASE_ANON_KEY ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) as string | undefined;
  if (url && key) {
    const { SupabaseBackend } = await import('./supabase-backend.ts');
    return new SupabaseBackend(url, key);
  }
  return new WsBackend(import.meta.env.VITE_WS_URL as string | undefined);
}

let backend: Backend | null = null;

export interface RoomApi {
  view: RoomView | null;
  status: ConnStatus;
  booting: boolean;
  create: (name: string) => Promise<void>;
  join: (code: string, name: string) => Promise<void>;
  act: (action: RoomAction) => Promise<void>;
  play: (action: GameAction) => Promise<void>;
}

export function useRoom(): RoomApi {
  const [view, setView] = useState<RoomView | null>(null);
  const [status, setStatus] = useState<ConnStatus>('connecting');
  const [booting, setBooting] = useState(true);
  const started = useRef(false);
  /** When the room last changed, as this phone saw it. */
  const changedAt = useRef(Date.now());
  const lastRev = useRef(-1);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      backend ??= await makeBackend();
      backend.start({
        onView: (v) => {
          storage('sc.room', v.code);
          // A new revision is activity; a re-sent copy of the same one is not.
          if (v.rev !== lastRev.current) {
            lastRev.current = v.rev;
            changedAt.current = Date.now();
            storage('sc.roomActive', String(changedAt.current));
          }
          setView(v);
        },
        onLeft: () => {
          storage('sc.room', null);
          setView(null);
        },
        onStatus: setStatus,
      });
      // A room this phone last saw move more than ROOM_IDLE_MS ago is over:
      // start on the home screen rather than rejoining it, whatever the
      // server still holds.
      const active = Number(storage('sc.roomActive') ?? 0);
      if (storage('sc.room') && (!active || Date.now() - active > ROOM_IDLE_MS)) {
        storage('sc.room', null);
      }
      const saved = storage('sc.room');
      if (saved) {
        backend
          .resume(saved)
          .then((ok) => {
            if (!ok) storage('sc.room', null);
          })
          .finally(() => setBooting(false));
      } else setBooting(false);
    })();
  }, []);

  // A room nobody has acted in for ROOM_IDLE_MS is over: this phone goes
  // back to the start screen instead of waiting forever.
  useEffect(() => {
    if (!view) return;
    const timer = setInterval(() => {
      if (!backend || Date.now() - changedAt.current < ROOM_IDLE_MS + 15_000) return;
      // Quiet this long: the room is over, here as on the server.
      storage('sc.room', null);
      storage('sc.roomActive', null);
      setView(null);
    }, 30_000);
    return () => clearInterval(timer);
  }, [view?.code]);

  const create = useCallback((name: string) => backend!.create(name), []);
  const join = useCallback((code: string, name: string) => backend!.join(code, name), []);
  const act = useCallback((a: RoomAction) => backend!.act(a), []);
  const play = useCallback((a: GameAction) => backend!.act({ type: 'game', action: a }), []);

  return { view, status, booting, create, join, act, play };
}
