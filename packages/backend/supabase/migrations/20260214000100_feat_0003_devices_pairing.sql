-- FEAT-0003: devices + pair requests persistence

create table if not exists public.devices (
  id text primary key,
  user_id uuid not null,
  name text not null,
  platform text not null,
  online boolean not null default false,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists devices_user_id_idx on public.devices (user_id);

create table if not exists public.pair_requests (
  id text primary key,
  user_id uuid not null,
  code text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create unique index if not exists pair_requests_code_key on public.pair_requests (code);
create index if not exists pair_requests_user_id_idx on public.pair_requests (user_id);

alter table public.devices enable row level security;
alter table public.pair_requests enable row level security;

create policy "devices_select_own" on public.devices
  for select
  using (auth.uid() = user_id);

create policy "devices_insert_own" on public.devices
  for insert
  with check (auth.uid() = user_id);

create policy "pair_requests_select_own" on public.pair_requests
  for select
  using (auth.uid() = user_id);

create policy "pair_requests_insert_own" on public.pair_requests
  for insert
  with check (auth.uid() = user_id);

create policy "pair_requests_delete_own" on public.pair_requests
  for delete
  using (auth.uid() = user_id);
