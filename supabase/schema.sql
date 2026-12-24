-- Rank it! — Supabase Schema
-- Paste and run this in your Supabase Dashboard -> SQL Editor

create table if not exists public.rooms (
  code text primary key,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists rooms_updated_at_idx on public.rooms (updated_at desc);

-- Enable Row Level Security (RLS)
alter table public.rooms enable row level security;

-- Grant table privileges to anonymous & authenticated party players
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.rooms to anon, authenticated;

-- Allow anonymous party players to create, read, and update rooms
drop policy if exists "Allow public read rooms" on public.rooms;
create policy "Allow public read rooms"
  on public.rooms for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert rooms" on public.rooms;
create policy "Allow public insert rooms"
  on public.rooms for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public update rooms" on public.rooms;
create policy "Allow public update rooms"
  on public.rooms for update
  to anon, authenticated
  using (true)
  with check (true);

-- Enable Realtime updates for the rooms table
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'rooms'
  ) then
    alter publication supabase_realtime add table public.rooms;
  end if;
end $$;
