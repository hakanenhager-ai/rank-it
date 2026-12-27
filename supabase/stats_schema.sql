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
  to anon
  with check (true);

drop policy if exists "Allow anon update room_stats" on public.room_stats;
create policy "Allow anon update room_stats"
  on public.room_stats for update
  to anon
  using (true)
  with check (true);

drop policy if exists "Allow anon select room_stats" on public.room_stats;
create policy "Allow anon select room_stats"
  on public.room_stats for select
  to anon
  using (true);

drop policy if exists "Allow anon insert category_usage_logs" on public.category_usage_logs;
create policy "Allow anon insert category_usage_logs"
  on public.category_usage_logs for insert
  to anon
  with check (true);

drop policy if exists "Allow anon select category_usage_logs" on public.category_usage_logs;
create policy "Allow anon select category_usage_logs"
  on public.category_usage_logs for select
  to anon
  using (true);

-- Grant table/view/sequence access to anon & authenticated roles
grant select, insert, update on table public.room_stats to anon, authenticated;
grant select, insert on table public.category_usage_logs to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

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
