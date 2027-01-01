-- Anonymous game statistics tables for Rank-it!
-- Run this once in Supabase Dashboard -> SQL Editor.

create table if not exists public.room_stats (
  room_key text primary key,
  room_code text not null,
  theme_id text not null default 'midnight',
  player_count integer not null default 1,
  rounds_played integer not null default 0,
  selected_categories text[] not null default '{}',
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

create index if not exists idx_room_stats_created_at
  on public.room_stats (created_at desc);

create table if not exists public.category_usage_logs (
  id bigint generated always as identity primary key,
  room_key text not null,
  category_id text not null,
  round_number integer not null,
  used_at timestamptz not null default now(),
  constraint uq_category_usage_room_round_cat unique (room_key, round_number, category_id)
);

create index if not exists idx_category_usage_category_used_at
  on public.category_usage_logs (category_id, used_at desc);

-- Row Level Security (anonymous write-only / upsert from the game client)
alter table public.room_stats enable row level security;
alter table public.category_usage_logs enable row level security;

drop policy if exists "Allow anon insert room_stats" on public.room_stats;
create policy "Allow anon insert room_stats"
  on public.room_stats for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon update room_stats" on public.room_stats;
create policy "Allow anon update room_stats"
  on public.room_stats for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow anon select room_stats" on public.room_stats;

drop policy if exists "Allow anon insert category_usage_logs" on public.category_usage_logs;
create policy "Allow anon insert category_usage_logs"
  on public.category_usage_logs for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow anon select category_usage_logs" on public.category_usage_logs;

-- Write-only privileges for anon & authenticated (read stats via Supabase Dashboard / service_role)
revoke select on table public.room_stats from anon, authenticated;
revoke select on table public.category_usage_logs from anon, authenticated;
revoke select on table public.category_popularity from anon, authenticated;
grant insert on table public.category_usage_logs to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- Write-only RPC for upserting room_stats without exposing SELECT on room_stats
create or replace function public.upsert_room_stats(
  p_room_key text,
  p_room_code text,
  p_theme_id text,
  p_player_count integer,
  p_rounds_played integer,
  p_selected_categories text[],
  p_created_at timestamptz,
  p_last_active_at timestamptz
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.room_stats (
    room_key,
    room_code,
    theme_id,
    player_count,
    rounds_played,
    selected_categories,
    created_at,
    last_active_at
  )
  values (
    p_room_key,
    p_room_code,
    coalesce(p_theme_id, 'midnight'),
    greatest(1, coalesce(p_player_count, 1)),
    greatest(0, coalesce(p_rounds_played, 0)),
    coalesce(p_selected_categories, '{}'),
    coalesce(p_created_at, now()),
    coalesce(p_last_active_at, now())
  )
  on conflict (room_key) do update set
    theme_id = excluded.theme_id,
    player_count = excluded.player_count,
    rounds_played = excluded.rounds_played,
    selected_categories = excluded.selected_categories,
    last_active_at = excluded.last_active_at;
end;
$$;

grant execute on function public.upsert_room_stats(
  text, text, text, integer, integer, text[], timestamptz, timestamptz
) to anon, authenticated;

-- Helpful view in Supabase Table Editor for most popular categories:
create or replace view public.category_popularity as
select
  category_id,
  count(*) as times_played,
  count(distinct room_key) as unique_rooms,
  max(used_at) as last_used_at
from public.category_usage_logs
group by category_id
order by times_played desc;

grant select on public.category_popularity to anon, authenticated;
