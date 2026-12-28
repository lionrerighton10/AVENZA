-- AVENZA initial relational model (review and apply through Supabase migrations)
create type public.account_role as enum ('traveller','guide','admin');
create type public.guide_verification_status as enum ('not_submitted','pending','verified','rejected','needs_more_info');
create type public.booking_status as enum ('requested','accepted','declined','cancelled','completed','disputed');
create type public.report_status as enum ('open','under_review','resolved','dismissed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_url text,
  role public.account_role not null default 'traveller',
  country text,
  preferred_language text default 'en',
  created_at timestamptz not null default now()
);

create table public.guide_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  headline text,
  bio text,
  city text not null,
  country text not null,
  languages text[] not null default '{}',
  specialties text[] not null default '{}',
  price_amount numeric(12,2),
  price_currency char(3),
  verification_status public.guide_verification_status not null default 'not_submitted',
  available boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.guide_verification_documents (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.guide_profiles(user_id) on delete cascade,
  document_type text not null,
  storage_path text not null,
  review_status public.guide_verification_status not null default 'pending',
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.guide_services (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.guide_profiles(user_id) on delete cascade,
  title text not null,
  description text,
  duration_minutes integer,
  price_amount numeric(12,2) not null,
  price_currency char(3) not null,
  active boolean not null default true
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  traveller_id uuid not null references public.profiles(id),
  guide_id uuid not null references public.guide_profiles(user_id),
  service_id uuid references public.guide_services(id),
  start_at timestamptz not null,
  end_at timestamptz,
  agreed_amount numeric(12,2) not null,
  currency char(3) not null,
  status public.booking_status not null default 'requested',
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  traveller_id uuid not null references public.profiles(id),
  guide_id uuid not null references public.guide_profiles(user_id),
  booking_id uuid references public.bookings(id),
  created_at timestamptz not null default now(),
  unique(traveller_id, guide_id, booking_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  body text not null,
  attachment_path text,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id),
  reviewer_id uuid not null references public.profiles(id),
  guide_id uuid not null references public.guide_profiles(user_id),
  rating integer not null check (rating between 1 and 5),
  body text,
  created_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  subject_user_id uuid references public.profiles(id),
  booking_id uuid references public.bookings(id),
  category text not null,
  details text not null,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  title text not null,
  destination_city text,
  destination_country text,
  start_date date,
  end_date date,
  budget_amount numeric(12,2),
  budget_currency char(3),
  itinerary jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  owner_id uuid not null references public.profiles(id),
  category text not null,
  amount numeric(12,2) not null,
  currency char(3) not null,
  note text,
  spent_at timestamptz not null default now()
);

-- IMPORTANT: enable RLS and add policies before exposing any table to clients.
-- Keep verification documents private. Only authorised reviewers should access them.
-- Keep admin checks server-side or in a protected role claim; never trust a client-set role.
