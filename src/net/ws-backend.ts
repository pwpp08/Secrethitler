import type { RoomAction } from '../engine/room.ts';
import { BackendError, deviceKey, type Backend, type BackendEvents } from './backend.ts';

type Pending = { resolve: () => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> };

/** Talks to server/node-server.ts over a WebSocket, reconnecting automatically. */
export class WsBackend implements Backend {
  private ws: WebSocket | null = null;
  private ev!: BackendEvents;
  private code: string | null = null;
  private reqId = 0;
  private pending = new Map<number, Pending>();
  private retry = 0;
  private openWaiters: (() => void)[] = [];
  private resumeWaiter: ((ok: boolean) => void) | null = null;
  private url: string;

  constructor(url?: string) {
    const loc = window.location;
    this.url = url ?? `${loc.protocol === 'https:' ? 'wss' : 'ws'}://${loc.host}/ws`;
  }

  start(events: BackendEvents) {
    this.ev = events;
    this.connect();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && (!this.ws || this.ws.readyState > 1)) this.connect();
    });
  }

  private connect() {
    this.ev.onStatus('connecting');
    const ws = new WebSocket(this.url);
    this.ws = ws;
    ws.onopen = () => {
      this.retry = 0;
      this.ev.onStatus('online');
      ws.send(JSON.stringify({ t: 'hello', key: deviceKey(), code: this.code ?? undefined }));
      this.openWaiters.splice(0).forEach((f) => f());
    };
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      switch (msg.t) {
        case 'view':
          this.code = msg.view.code;
          this.resumeWaiter?.(true);
          this.resumeWaiter = null;
          this.ev.onView(msg.view);
          break;
        case 'no_room':
          this.resumeWaiter?.(false);
          this.resumeWaiter = null;
          if (this.code) {
            this.code = null;
            this.ev.onLeft();
          }
          break;
        case 'left':
          this.code = null;
          this.ev.onLeft();
          break;
        case 'ok':
        case 'error': {
          const p = this.pending.get(msg.reqId);
          if (!p) break;
          this.pending.delete(msg.reqId);
          clearTimeout(p.timer);
          if (msg.t === 'ok') p.resolve();
          else p.reject(new BackendError(msg.code));
          break;
        }
      }
    };
    ws.onclose = () => {
      if (this.ws !== ws) return;
      this.ev.onStatus('offline');
      for (const [id, p] of this.pending) {
        clearTimeout(p.timer);
        p.reject(new BackendError('offline'));
        this.pending.delete(id);
      }
      const delay = Math.min(8000, 500 * 2 ** this.retry++);
      setTimeout(() => this.connect(), delay);
    };
  }

  private whenOpen(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) return Promise.resolve();
    return new Promise((res) => this.openWaiters.push(res));
  }

  private async request(msg: Record<string, unknown>): Promise<void> {
    await this.whenOpen();
    const reqId = ++this.reqId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(reqId);
        reject(new BackendError('offline'));
      }, 10_000);
      this.pending.set(reqId, { resolve, reject, timer });
      this.ws!.send(JSON.stringify({ ...msg, reqId }));
    });
  }

  async resume(code: string): Promise<boolean> {
    this.code = code;
    await this.whenOpen();
    return new Promise((res) => {
      this.resumeWaiter = res;
      this.ws!.send(JSON.stringify({ t: 'hello', key: deviceKey(), code }));
      setTimeout(() => {
        if (this.resumeWaiter === res) {
          this.resumeWaiter = null;
          res(false);
        }
      }, 8000);
    });
  }

  create(name: string) {
    return this.request({ t: 'create', key: deviceKey(), name });
  }

  join(code: string, name: string) {
    return this.request({ t: 'join', key: deviceKey(), code, name });
  }

  act(action: RoomAction) {
    return this.request({ t: 'act', action });
  }
}
