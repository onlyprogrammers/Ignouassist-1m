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

-- Course content is normalized separately from marketplace listings so the
-- learning catalogue can grow without losing existing uploaded materials.
create table if not exists programmes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text,
  default_language text not null default 'en',
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text,
  credit_points numeric(4, 1),
  default_language text not null default 'en',
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists programme_courses (
  programme_id uuid not null references programmes(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  semester text,
  is_elective boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (programme_id, course_id)
);

create index if not exists programme_courses_course_idx
  on programme_courses (course_id);

create table if not exists course_units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  unit_number integer not null,
  title text not null,
  description text,
  estimated_minutes integer,
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, unit_number)
);

create table if not exists course_topics (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references course_units(id) on delete cascade,
  topic_number integer not null,
  title text not null,
  description text,
  learning_outcomes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (unit_id, topic_number)
);

create table if not exists course_sources (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  title text not null,
  source_type text not null
    check (source_type in ('official', 'original', 'licensed', 'student_submission', 'ai_assisted')),
  url text,
  publisher text,
  reference_code text,
  language text not null default 'en',
  rights_status text not null default 'unknown'
    check (rights_status in ('unknown', 'cleared', 'restricted')),
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'verified', 'rejected')),
  verified_by uuid references users(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists course_sources_course_verification_idx
  on course_sources (course_id, verification_status);

create table if not exists course_resources (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  unit_id uuid references course_units(id) on delete set null,
  topic_id uuid references course_topics(id) on delete set null,
  legacy_material_id uuid references marketplace_materials(id) on delete set null,
  resource_type text not null
    check (resource_type in ('notes', 'assignment', 'pyq', 'important_questions', 'mcq', 'flashcard', 'revision_sheet', 'study_plan', 'video', 'audio', 'reference')),
  title text not null,
  description text,
  language text not null default 'en',
  difficulty text not null default 'general'
    check (difficulty in ('foundation', 'general', 'exam_focused', 'advanced')),
  content_origin text not null default 'original'
    check (content_origin in ('official', 'original', 'student_submission', 'ai_assisted', 'ai_generated')),
  access_level text not null default 'public'
    check (access_level in ('public', 'authenticated', 'premium')),
  publication_status text not null default 'draft'
    check (publication_status in ('draft', 'in_review', 'published', 'archived')),
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'verified', 'rejected')),
  current_version_number integer not null default 1,
  published_at timestamptz,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists course_resources_public_idx
  on course_resources (course_id, publication_status, verification_status, resource_type);

create unique index if not exists course_resources_legacy_material_idx
  on course_resources (legacy_material_id)
  where legacy_material_id is not null;

create table if not exists course_resource_sources (
  resource_id uuid not null references course_resources(id) on delete cascade,
  source_id uuid not null references course_sources(id) on delete restrict,
  locator text,
  created_at timestamptz not null default now(),
  primary key (resource_id, source_id)
);

create table if not exists course_resource_versions (
  id uuid primary key default gen_random_uuid(),
  resource_id uuid not null references course_resources(id) on delete cascade,
  version_number integer not null,
  content text,
  file_url text,
  preview_url text,
  thumbnail_url text,
  structured jsonb not null default '{}'::jsonb,
  ai_provider text,
  ai_model text,
  generation_prompt text,
  review_status text not null default 'draft'
    check (review_status in ('draft', 'pending_review', 'approved', 'rejected')),
  review_notes text,
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamptz,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (resource_id, version_number)
);

create index if not exists course_resource_versions_review_idx
  on course_resource_versions (resource_id, review_status, version_number desc);

create table if not exists course_resource_reviews (
  id uuid primary key default gen_random_uuid(),
  resource_version_id uuid not null references course_resource_versions(id) on delete cascade,
  action text not null check (action in ('approved', 'rejected', 'returned_for_changes', 'published', 'unpublished')),
  notes text,
  reviewer_id uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists content_generation_jobs (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id) on delete set null,
  resource_id uuid references course_resources(id) on delete set null,
  requested_by uuid references users(id) on delete set null,
  job_type text not null,
  input jsonb not null default '{}'::jsonb,
  source_ids jsonb not null default '[]'::jsonb,
  provider text,
  model text,
  status text not null default 'queued'
    check (status in ('queued', 'running', 'completed', 'failed', 'cancelled')),
  output jsonb not null default '{}'::jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists content_generation_jobs_course_created_idx
  on content_generation_jobs (course_id, created_at desc);

create table if not exists student_course_progress (
  user_id uuid not null references users(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  completion_percent numeric(5, 2) not null default 0
    check (completion_percent >= 0 and completion_percent <= 100),
  last_resource_id uuid references course_resources(id) on delete set null,
  started_at timestamptz,
  completed_at timestamptz,
  last_activity_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create table if not exists student_unit_progress (
  user_id uuid not null references users(id) on delete cascade,
  unit_id uuid not null references course_units(id) on delete cascade,
  completed boolean not null default false,
  progress_percent numeric(5, 2) not null default 0
    check (progress_percent >= 0 and progress_percent <= 100),
  last_activity_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, unit_id)
);

create table if not exists student_learning_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  course_id uuid references courses(id) on delete set null,
  resource_id uuid references course_resources(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists student_learning_events_course_idx
  on student_learning_events (course_id, event_type, created_at desc);

create table if not exists course_demand_events (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  event_type text not null
    check (event_type in ('view', 'search', 'download', 'request', 'start', 'complete')),
  user_id uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists course_demand_events_course_created_idx
  on course_demand_events (course_id, created_at desc);

create table if not exists course_demand_scores (
  course_id uuid primary key references courses(id) on delete cascade,
  demand_score numeric(10, 2) not null default 0,
  quality_score numeric(10, 2) not null default 0,
  computed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- AI retrieval and draft review metadata.
alter table knowledge_chunks add column if not exists course_id uuid references courses(id) on delete set null;
alter table knowledge_chunks add column if not exists course_code text;
alter table knowledge_chunks add column if not exists verification_status text not null default 'unverified';
alter table knowledge_chunks add column if not exists publication_status text not null default 'draft';
create index if not exists knowledge_chunks_course_public_idx
  on knowledge_chunks (course_code, publication_status, verification_status);

alter table ai_generated_content add column if not exists course_id uuid references courses(id) on delete set null;
alter table ai_generated_content add column if not exists source_ids jsonb not null default '[]'::jsonb;
alter table ai_generated_content add column if not exists verification_status text not null default 'unverified';
alter table ai_generated_content add column if not exists review_status text not null default 'pending_review';
alter table ai_generated_content add column if not exists review_notes text;
alter table ai_generated_content add column if not exists reviewed_by uuid references users(id) on delete set null;
alter table ai_generated_content add column if not exists reviewed_at timestamptz;
alter table ai_generated_content add column if not exists ai_provider text;
alter table ai_generated_content add column if not exists ai_model text;
alter table ai_generated_content add column if not exists publish_requested boolean not null default false;
create index if not exists ai_generated_content_review_idx
  on ai_generated_content (review_status, created_at desc);

-- Preserve existing approved marketplace material by registering its course
-- metadata. Listings remain where they are; no files or ownership records move.
insert into programmes (code, title, publication_status)
select distinct upper(trim(programme)), upper(trim(programme)), 'published'
from marketplace_materials
where programme is not null and trim(programme) <> ''
on conflict (code) do nothing;

insert into courses (code, title, publication_status)
select upper(trim(course_code)),
       coalesce(nullif(max(subject), ''), upper(trim(course_code))),
       'published'
from marketplace_materials
where course_code is not null and trim(course_code) <> ''
group by upper(trim(course_code))
on conflict (code) do nothing;

insert into programme_courses (programme_id, course_id, semester)
select distinct p.id, c.id, nullif(trim(m.semester), '')
from marketplace_materials m
join programmes p on p.code = upper(trim(m.programme))
join courses c on c.code = upper(trim(m.course_code))
where m.programme is not null and trim(m.programme) <> ''
  and m.course_code is not null and trim(m.course_code) <> ''
on conflict (programme_id, course_id) do nothing;
