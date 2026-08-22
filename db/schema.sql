create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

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
  photo_url text,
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
  material_type text not null check (material_type in ('assignment', 'notes', 'pdf', 'book', 'paper', 'course', 'other')),
  programme text,
  course_code text,
  subject text,
  semester text,
  assignment_code text,
  session text,
  exam_year text,
  exam_type text,
  access_type text not null default 'free' check (access_type in ('free', 'paid', 'subscription', 'premium')),
  price_paise integer not null default 0,
  currency text not null default 'INR',
  file_url text not null,
  preview_url text,
  thumbnail_url text,
  tags jsonb not null default '[]'::jsonb,
  seller_name text,
  seller_email text,
  review_note text,
  reviewed_at timestamptz,
  reviewed_by uuid references users(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  view_count integer not null default 0,
  download_count integer not null default 0,
  likes_count integer not null default 0,
  rating real not null default 0,
  review_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists marketplace_materials_public_idx
  on marketplace_materials (status, material_type, created_at desc);

create index if not exists marketplace_materials_programme_course_idx
  on marketplace_materials (status, material_type, upper(programme), upper(course_code), created_at desc);

create index if not exists marketplace_materials_programme_semester_idx
  on marketplace_materials (status, upper(programme), semester, upper(course_code));

create index if not exists marketplace_materials_search_idx
  on marketplace_materials using gin (
    to_tsvector('simple',
      coalesce(title, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(programme, '') || ' ' ||
      coalesce(course_code, '') || ' ' ||
      coalesce(subject, '') || ' ' ||
      coalesce(semester, '') || ' ' ||
      coalesce(assignment_code, '') || ' ' ||
      coalesce(session, '') || ' ' ||
      coalesce(exam_year, '') || ' ' ||
      coalesce(exam_type, '') || ' ' ||
      coalesce(seller_name, '')
    )
  );

create index if not exists marketplace_materials_course_trgm_idx
  on marketplace_materials using gin (upper(course_code) gin_trgm_ops);

create index if not exists marketplace_materials_title_trgm_idx
  on marketplace_materials using gin (title gin_trgm_ops);

create unique index if not exists marketplace_materials_file_unique_idx
  on marketplace_materials (material_type, file_url);

create table if not exists download_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  material_id uuid references marketplace_materials(id) on delete set null,
  file_url text,
  downloaded_at timestamptz not null default now()
);

create table if not exists material_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  material_id uuid not null references marketplace_materials(id) on delete cascade,
  source text not null default 'purchase',
  stripe_checkout_session_id text,
  razorpay_payment_link_id text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, material_id)
);

create index if not exists material_entitlements_user_idx
  on material_entitlements (user_id, material_id);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  material_id uuid references marketplace_materials(id) on delete set null,
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  razorpay_payment_link_id text unique,
  razorpay_payment_id text,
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
alter table marketplace_materials add column if not exists subject text;
alter table marketplace_materials add column if not exists assignment_code text;
alter table marketplace_materials add column if not exists session text;
alter table marketplace_materials add column if not exists exam_year text;
alter table marketplace_materials add column if not exists exam_type text;
alter table marketplace_materials add column if not exists access_type text not null default 'free';
alter table marketplace_materials add column if not exists thumbnail_url text;
alter table marketplace_materials add column if not exists tags jsonb not null default '[]'::jsonb;
alter table marketplace_materials add column if not exists view_count integer not null default 0;
alter table marketplace_materials add column if not exists download_count integer not null default 0;
alter table marketplace_materials add column if not exists likes_count integer not null default 0;
alter table marketplace_materials add column if not exists rating real not null default 0;
alter table marketplace_materials add column if not exists review_count integer not null default 0;
alter table marketplace_materials add column if not exists review_note text;
alter table marketplace_materials add column if not exists reviewed_at timestamptz;
alter table marketplace_materials add column if not exists reviewed_by uuid references users(id) on delete set null;
update marketplace_materials set material_type = 'notes' where material_type = 'note';
update marketplace_materials set material_type = 'paper' where material_type = 'question_paper';
alter table marketplace_materials drop constraint if exists marketplace_materials_material_type_check;
alter table marketplace_materials add constraint marketplace_materials_material_type_check
  check (material_type in ('assignment', 'notes', 'pdf', 'book', 'paper', 'course', 'other'));
alter table marketplace_materials drop constraint if exists marketplace_materials_access_type_check;
alter table marketplace_materials add constraint marketplace_materials_access_type_check
  check (access_type in ('free', 'paid', 'subscription', 'premium'));
update marketplace_materials
set access_type = case when price_paise > 0 then 'paid' else 'free' end
where access_type is null or access_type = '';

create table if not exists page_visits (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  page_group text,
  referrer text,
  user_agent text,
  ip_address text,
  created_at timestamptz not null default now()
);

create index if not exists page_visits_path_created_idx
  on page_visits (path, created_at desc);

alter table material_entitlements add column if not exists razorpay_payment_link_id text;
update material_entitlements
set razorpay_payment_link_id = stripe_checkout_session_id
where razorpay_payment_link_id is null and stripe_checkout_session_id is not null;

alter table payments add column if not exists razorpay_payment_link_id text;
alter table payments add column if not exists razorpay_payment_id text;
update payments
set razorpay_payment_link_id = stripe_checkout_session_id
where razorpay_payment_link_id is null and stripe_checkout_session_id is not null;
update payments
set razorpay_payment_id = stripe_payment_intent_id
where razorpay_payment_id is null and stripe_payment_intent_id is not null;

create index if not exists payments_user_status_created_idx
  on payments (user_id, status, created_at desc);

create unique index if not exists payments_razorpay_payment_link_unique_idx
  on payments (razorpay_payment_link_id)
  where razorpay_payment_link_id is not null and razorpay_payment_link_id <> '';

create index if not exists download_history_user_downloaded_idx
  on download_history (user_id, downloaded_at desc);

-- Contact / Support tickets
create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  name text not null,
  email text not null,
  subject text not null,
  category text not null default 'general'
    check (category in ('general', 'assignment', 'payment', 'technical', 'account', 'other')),
  message text not null,
  status text not null default 'open'
    check (status in ('open', 'in_progress', 'resolved', 'closed')),
  priority text not null default 'normal'
    check (priority in ('low', 'normal', 'high', 'urgent')),
  admin_reply text,
  admin_replied_at timestamptz,
  admin_replied_by text,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_messages_status_created_idx
  on contact_messages (status, created_at desc);

create extension if not exists vector;

create table if not exists knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  source_type text not null default 'unknown',
  source_id text,
  title text,
  content text not null,
  page integer,
  metadata jsonb not null default '{}'::jsonb,
  embedding vector(1536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists knowledge_chunks_embedding_idx
  on knowledge_chunks using ivfflat (embedding vector_cosine_ops);

create table if not exists ai_cache (
  id uuid primary key default gen_random_uuid(),
  query text not null,
  course_code text not null default '',
  response text not null,
  provider text not null,
  model text not null,
  source_ids text[] not null default '{}',
  expires_at timestamptz not null default now() + interval '14 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (query, course_code)
);

create index if not exists ai_cache_query_course_idx
  on ai_cache (query, course_code);

create table if not exists ai_generated_content (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  content_type text not null,
  title text not null,
  prompt text not null default '',
  content text not null,
  structured jsonb not null default '{}'::jsonb,
  programme text,
  course_code text,
  tags jsonb not null default '[]'::jsonb,
  status text not null default 'saved' check (status in ('saved', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ai_generated_content_user_created_idx
  on ai_generated_content (user_id, created_at desc);

create index if not exists ai_generated_content_type_created_idx
  on ai_generated_content (content_type, created_at desc);

create index if not exists contact_messages_email_idx
  on contact_messages (email);
