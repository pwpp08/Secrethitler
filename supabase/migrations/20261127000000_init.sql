-- Shadow Chancellor: authoritative room state + per-player views.

-- Full room state, including every secret. Only the Edge Function (service role) touches it.
create table if not exists public.rooms (
  code text primary key,
  state jsonb not null,
  rev integer not null,
  updated_at timestamptz not null default now()
);
alter table public.rooms enable row level security;
-- (no policies: clients can never read or write rooms directly)

-- What each player is allowed to see. A null view means "you are no longer in this room".
create table if not exists public.player_views (
  room_code text not null references public.rooms(code) on delete cascade,
  user_id uuid not null,
  view jsonb,
  updated_at timestamptz not null default now(),
  primary key (room_code, user_id)
);
create index if not exists player_views_user_idx on public.player_views (user_id);
alter table public.player_views enable row level security;

drop policy if exists "players read their own view" on public.player_views;
create policy "players read their own view"
  on public.player_views for select
  to authenticated
  using (user_id = (select auth.uid()));

alter publication supabase_realtime add table public.player_views;

-- Housekeeping: forget rooms idle for more than a day.
create or replace function public.cleanup_old_rooms() returns void
language sql security definer set search_path = '' as $$
  delete from public.rooms where updated_at < now() - interval '1 day';
$$;
revoke all on function public.cleanup_old_rooms() from public, anon, authenticated;
