// Supabase transport: actions go through the `game` Edge Function (which runs
// the rules with the service role), and each player receives only their own
// view through Realtime on the `player_views` table, protected by RLS.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { RoomAction, RoomView } from '../engine/room.ts';
import { BackendError, type Backend, type BackendEvents } from './backend.ts';

export class SupabaseBackend implements Backend {
  private sb: SupabaseClient;
  private ev!: BackendEvents;
  private uid: string | null = null;
  private code: string | null = null;
  private lastRev = 0;
  private ready: Promise<void> | null = null;

  constructor(url: string, anonKey: string) {
    this.sb = createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  }

  start(events: BackendEvents) {
    this.ev = events;
    this.ready = this.init();
  }

  private async init() {
    this.ev.onStatus('connecting');
    let { data } = await this.sb.auth.getSession();
    if (!data.session) {
      const res = await this.sb.auth.signInAnonymously();
      if (res.error) {
        this.ev.onStatus('offline');
        throw new BackendError('auth_failed');
      }
      data = { session: res.data.session! };
    }
    this.uid = data.session!.user.id;
    this.sb
      .channel(`views-${this.uid}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'player_views', filter: `user_id=eq.${this.uid}` },
        (payload) => {
          const row = payload.new as { room_code: string; view: RoomView | null } | undefined;
          if (row?.room_code) this.receive(row.room_code, row.view);
        },
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          this.ev.onStatus('online');
          if (this.code) void this.refresh(this.code);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') this.ev.onStatus('offline');
      });
  }

  private receive(code: string, view: RoomView | null) {
    if (code !== this.code) return;
    if (!view) {
      this.code = null;
      this.ev.onLeft();
      return;
    }
    if (view.rev < this.lastRev) return; // stale
    this.lastRev = view.rev;
    this.ev.onView(view);
  }

  private async refresh(code: string): Promise<boolean> {
    const { data } = await this.sb.from('player_views').select('view').eq('room_code', code).eq('user_id', this.uid!).maybeSingle();
    if (!data?.view) return false;
    this.lastRev = 0;
    this.receive(code, data.view as RoomView);
    return true;
  }

  private async call(body: Record<string, unknown>): Promise<{ code?: string }> {
    await this.ready;
    const { data, error } = await this.sb.functions.invoke('game', { body });
    if (error) {
      let code = 'server_error';
      try {
        const ctx = (error as { context?: Response }).context;
        if (ctx) code = (await ctx.json()).code ?? code;
      } catch {
        /* ignore */
      }
      throw new BackendError(code);
    }
    return data ?? {};
  }

  async resume(code: string) {
    await this.ready;
    this.code = code;
    this.lastRev = 0;
    try {
      await this.call({ op: 'resume', code });
    } catch {
      this.code = null;
      return false;
    }
    return this.refresh(code);
  }

  async create(name: string) {
    const res = await this.call({ op: 'create', name });
    this.code = res.code!;
    this.lastRev = 0;
    await this.refresh(this.code);
  }

  async join(code: string, name: string) {
    this.code = code;
    this.lastRev = 0;
    await this.call({ op: 'join', code, name });
    await this.refresh(code);
  }

  async act(action: RoomAction) {
    if (!this.code) throw new BackendError('not_in_room');
    await this.call({ op: 'act', code: this.code, action });
  }
}
