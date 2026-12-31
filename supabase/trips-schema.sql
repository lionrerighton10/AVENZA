-- AVENZA trip planning tables
-- Run once in Supabase SQL Editor.

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination text not null check (char_length(destination) between 1 and 120),
  start_date date,
  end_date date,
  budget numeric(12,2) check (budget is null or budget >= 0),
  currency text not null default 'USD' check (currency in ('USD','KES','EUR','GBP','TZS','UGX','RWF','ZAR','JPY')),
  notes text,
  status text not null default 'Planning' check (status in ('Planning','Booked','Completed','Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trips_dates_valid check (start_date is null or end_date is null or end_date >= start_date)
);

create index if not exists trips_user_created_idx
  on public.trips (user_id, created_at desc);

alter table public.trips enable row level security;

drop policy if exists "Users can view their own trips" on public.trips;
create policy "Users can view their own trips"
  on public.trips for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own trips" on public.trips;
create policy "Users can create their own trips"
  on public.trips for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own trips" on public.trips;
create policy "Users can update their own trips"
  on public.trips for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own trips" on public.trips;
create policy "Users can delete their own trips"
  on public.trips for delete to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.trips to authenticated;
