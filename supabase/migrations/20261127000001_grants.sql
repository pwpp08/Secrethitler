-- Newer Supabase projects don't grant table privileges to the API roles by default.
-- The Edge Function (service_role) manages both tables; players only read their own
-- view (row-level security still limits them to user_id = auth.uid()).
grant select, insert, update, delete on public.rooms to service_role;
grant select, insert, update, delete on public.player_views to service_role;
grant select on public.player_views to authenticated;
grant execute on function public.cleanup_old_rooms() to service_role;
