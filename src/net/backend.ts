import type { RoomAction, RoomView } from '../engine/room.ts';

export type ConnStatus = 'connecting' | 'online' | 'offline';

export class BackendError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

export interface BackendEvents {
  onView: (view: RoomView) => void;
  onLeft: () => void;
  onStatus: (s: ConnStatus) => void;
}

/** A transport that talks to an authoritative game server. */
export interface Backend {
  start(events: BackendEvents): void;
  /** Re-attach to a room this device is already seated in. Resolves false if not possible. */
  resume(code: string): Promise<boolean>;
  create(name: string): Promise<void>;
  join(code: string, name: string): Promise<void>;
  act(action: RoomAction): Promise<void>;
}

export function storage(key: string, value?: string | null): string | null {
  try {
    if (value === undefined) return localStorage.getItem(key);
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
  return value ?? null;
}

/** A random secret that identifies this device as a seat in a room. */
export function deviceKey(): string {
  let k = storage('sc.key');
  if (!k) {
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    k = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    storage('sc.key', k);
  }
  return k;
}
