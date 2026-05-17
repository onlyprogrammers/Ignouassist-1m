create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text,
  email text not null unique,
  phone text,
  enrollment_number text unique,
  programme text,
  password_hash text,
  role text not null default 'student',
  account_status text not null default 'unverified' check (account_status in ('unverified', 'active', 'suspended')),
  email_verified_at timestamptz,
  phone_verified_at timestamptz,
  auth_provider text not null default 'credentials',
  google_sub text unique,
  last_login_at timestamptz,
  last_login_ip text,
  last_login_user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1
    from users
    where phone is not null and phone <> ''
    group by phone
    having count(*) > 1
  ) then
    execute $create_index$create unique index if not exists users_phone_unique_idx on users (phone) where phone is not null and phone <> ''$create_index$;
  end if;
end
$$;

create table if not exists auth_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  channel text not null check (channel in ('email', 'phone')),
  purpose text not null check (purpose in ('signup', 'password_reset', 'sensitive_action')),
  target text not null,
  token_hash text unique,
  otp_hash text,
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  resend_available_at timestamptz,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists auth_verifications_lookup_idx
  on auth_verifications (purpose, target, expires_at);

create table if not exists user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  token_hash text not null unique,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revoked_reason text
);

create index if not exists user_sessions_user_active_idx
  on user_sessions (user_id, expires_at desc)
  where revoked_at is null;

create table if not exists account_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  event_type text not null,
  ip_address text,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists account_activity_user_idx
  on account_activity (user_id, created_at desc);

create table if not exists user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  plan_name text not null,
  status text not null default 'active',
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists scrape_cache (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  cache_key text not null,
  payload jsonb not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, cache_key)
);

create index if not exists scrape_cache_lookup_idx
  on scrape_cache (kind, cache_key, expires_at);

create table if not exists marketplace_materials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  title text not null,
  description text,
  material_type text not null check (material_type in ('assignment', 'notes', 'book', 'paper', 'other')),
  programme text,
  course_code text,
  semester text,
  price_paise integer not null default 0,
  currency text not null default 'INR',
  file_url text not null,
  preview_url text,
  seller_name text,
  seller_email text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists marketplace_materials_public_idx
  on marketplace_materials (status, material_type, created_at desc);

create unique index if not exists marketplace_materials_file_unique_idx
  on marketplace_materials (material_type, file_url);

create table if not exists download_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  material_id uuid references marketplace_materials(id) on delete set null,
  file_url text,
  downloaded_at timestamptz not null default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  material_id uuid references marketplace_materials(id) on delete set null,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  amount_paise integer not null,
  currency text not null default 'INR',
  status text not null default 'created',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists admin_visits (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  user_agent text,
  ip_address text,
  created_at timestamptz not null default now()
);

alter table marketplace_materials add column if not exists semester text;
