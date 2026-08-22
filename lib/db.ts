import { getRdsAuthToken } from '@/lib/rds-auth-token'
import fs from 'fs'
import path from 'path'
import type { Pool, PoolClient, QueryResult } from 'pg'

export type QueryValue = string | number | boolean | null | Date | Record<string, unknown> | unknown[]

export type DbMaterial = {
  id: string
  title: string
  description: string | null
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  subject: string | null
  assignment_code: string | null
  session: string | null
  exam_year: string | null
  exam_type: string | null
  access_type: string
  price_paise: number
  currency: string
  file_url: string
  preview_url: string | null
  thumbnail_url: string | null
  seller_name: string | null
  status: string
  view_count: number
  download_count: number
  likes_count: number
  rating: number
  review_count: number
  created_at: string
}

const DEFAULT_RDS_HOST = 'database-1.c3qckuwyatfg.ap-south-1.rds.amazonaws.com'
const DEFAULT_RDS_REGION = 'ap-south-1'
const DEFAULT_QUERY_TIMEOUT_MS = Number(process.env.PG_QUERY_TIMEOUT_MS || 8000)
const RUNTIME_MIGRATION_ID = 'runtime-bootstrap-2026-08-22'

const globalForDb = globalThis as typeof globalThis & {
  pgPool?: Pool
  dbMigrationsDone?: boolean
}

export function isDbEnabled() {
  return process.env.IGNOU_DB_ENABLED === 'true' || Boolean(process.env.DATABASE_URL)
}

function getSslConfig() {
  if (process.env.PGSSL === 'false') {
    return undefined
  }

  const caPath = process.env.PGSSL_CA_PATH || process.env.RDS_CA_PATH || './global-bundle.pem'
  const absoluteCaPath = path.isAbsolute(caPath)
    ? caPath
    : path.join(/* turbopackIgnore: true */ process.cwd(), caPath)

  if (fs.existsSync(absoluteCaPath)) {
    return {
      rejectUnauthorized: true,
      ca: fs.readFileSync(absoluteCaPath, 'utf8'),
    }
  }

  return { rejectUnauthorized: false }
}

async function buildPoolConfig() {
  const ssl = getSslConfig()

  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl,
      max: Number(process.env.PG_POOL_MAX || 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: DEFAULT_QUERY_TIMEOUT_MS,
    }
  }

  const region = process.env.AWS_REGION || process.env.RDS_REGION || DEFAULT_RDS_REGION
  const host = process.env.RDS_HOST || process.env.PGHOST || DEFAULT_RDS_HOST
  const user = process.env.RDS_USER || process.env.PGUSER || 'postgres'
  const database = process.env.RDS_DATABASE || process.env.PGDATABASE || 'postgres'
  const port = Number(process.env.RDS_PORT || process.env.PGPORT || 5432)
  let password = process.env.RDS_PASSWORD || process.env.PGPASSWORD || ''

  if (!password && process.env.RDS_USE_IAM === 'true') {
    password = await getRdsAuthToken({ region, host, port, user })
  }

  if (!password) {
    throw new Error('Missing database password. Set RDS_PASSWORD, PGPASSWORD, DATABASE_URL, or RDS_USE_IAM=true.')
  }

  return {
    host,
    port,
    database,
    user,
    password,
    ssl,
    max: Number(process.env.PG_POOL_MAX || 5),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: DEFAULT_QUERY_TIMEOUT_MS,
  }
}

export async function getPool(): Promise<Pool> {
  if (!isDbEnabled()) {
    throw new Error('Database is not enabled. Set IGNOU_DB_ENABLED=true and RDS/DATABASE env vars.')
  }

  if (!globalForDb.pgPool) {
    const { Pool } = require('pg') as typeof import('pg')
    globalForDb.pgPool = new Pool(await buildPoolConfig())
  }

  return globalForDb.pgPool
}

function loadSchemaSql() {
  const schemaPath = path.join(process.cwd(), 'db', 'schema.sql')
  return fs.readFileSync(schemaPath, 'utf8')
}

async function hasAppliedRuntimeMigration(client: PoolClient) {
  await client.query(`
    create table if not exists app_schema_migrations (
      migration_id text primary key,
      applied_at timestamptz not null default now()
    )
  `)
  const result = await client.query<{ migration_id: string }>(
    'select migration_id from app_schema_migrations where migration_id = $1',
    [RUNTIME_MIGRATION_ID],
  )
  return result.rows.length > 0
}

async function recordRuntimeMigration(client: PoolClient) {
  await client.query(
    'insert into app_schema_migrations (migration_id) values ($1) on conflict do nothing',
    [RUNTIME_MIGRATION_ID],
  )
}

function isBenignMigrationError(error: unknown) {
  const dbError = error as { code?: string; message?: string }
  return (
    dbError.code === '42710' ||
    dbError.code === '42P07' ||
    (dbError.code === '23505' && dbError.message?.includes('pg_extension_name_index'))
  )
}

async function runMigrations(client: PoolClient) {
  if (globalForDb.dbMigrationsDone) return

  const schemaSql = loadSchemaSql()

  // Prevent concurrent migration runs from different connections which can
  // cause deadlocks. Use a PostgreSQL advisory lock to serialize migrations.
  const ADVISORY_LOCK_KEY = 987654321
  try {
    await client.query('select pg_advisory_lock($1)', [ADVISORY_LOCK_KEY])
    if (await hasAppliedRuntimeMigration(client)) {
      globalForDb.dbMigrationsDone = true
      return
    }
    if (!globalForDb.dbMigrationsDone) {
      try {
        await client.query(schemaSql)
        console.log('Database schema initialized from db/schema.sql')
      } catch (error) {
        if (!isBenignMigrationError(error)) {
          console.error('Database schema initialization from db/schema.sql failed:', error)
        }
      }
    }

    for (const statement of getRuntimeMigrationStatements()) {
      try {
        await client.query(statement)
      } catch (error) {
        if (!isBenignMigrationError(error)) {
          console.error('Database migration skipped:', error)
        }
      }
    }

    await recordRuntimeMigration(client)
    globalForDb.dbMigrationsDone = true
  } finally {
    try {
      await client.query('select pg_advisory_unlock($1)', [ADVISORY_LOCK_KEY])
    } catch (unlockErr) {
      console.error('Failed to release advisory lock:', unlockErr)
    }
  }

  function getRuntimeMigrationStatements() {
    return [
    `alter table users alter column password_hash drop not null`,
    `alter table users add column if not exists account_status text not null default 'active'`,
    `alter table users add column if not exists email_verified_at timestamptz`,
    `alter table users add column if not exists phone_verified_at timestamptz`,
    `alter table users add column if not exists auth_provider text not null default 'credentials'`,
    `alter table users add column if not exists google_sub text unique`,
    `alter table users add column if not exists photo_url text`,
    `alter table users add column if not exists last_login_at timestamptz`,
    `alter table users add column if not exists last_login_ip text`,
    `alter table users add column if not exists last_login_user_agent text`,
    `update users set account_status = 'active' where account_status is null`,
    `do $$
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
    $$`,
    `create table if not exists auth_verifications (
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
    )`,
    `create index if not exists auth_verifications_lookup_idx on auth_verifications (purpose, target, expires_at)`,
    `create table if not exists user_sessions (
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
    )`,
    `create index if not exists user_sessions_user_active_idx on user_sessions (user_id, expires_at desc) where revoked_at is null`,
    `create table if not exists account_activity (
      id uuid primary key default gen_random_uuid(),
      user_id uuid references users(id) on delete cascade,
      event_type text not null,
      ip_address text,
      user_agent text,
      metadata jsonb not null default '{}'::jsonb,
      created_at timestamptz not null default now()
    )`,
    `create index if not exists account_activity_user_idx on account_activity (user_id, created_at desc)`,
    `create table if not exists user_subscriptions (
      id uuid primary key default gen_random_uuid(),
      user_id uuid not null references users(id) on delete cascade,
      plan_name text not null,
      status text not null default 'active',
      starts_at timestamptz not null default now(),
      ends_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )`,
    `alter table marketplace_materials add column if not exists semester text`,
    `alter table marketplace_materials add column if not exists subject text`,
    `alter table marketplace_materials add column if not exists assignment_code text`,
    `alter table marketplace_materials add column if not exists session text`,
    `alter table marketplace_materials add column if not exists exam_year text`,
    `alter table marketplace_materials add column if not exists exam_type text`,
    `alter table marketplace_materials add column if not exists access_type text not null default 'free'`,
    `alter table marketplace_materials add column if not exists thumbnail_url text`,
    `alter table marketplace_materials add column if not exists tags jsonb not null default '[]'::jsonb`,
    `alter table marketplace_materials add column if not exists view_count integer not null default 0`,
    `alter table marketplace_materials add column if not exists download_count integer not null default 0`,
    `alter table marketplace_materials add column if not exists likes_count integer not null default 0`,
    `alter table marketplace_materials add column if not exists rating real not null default 0`,
    `alter table marketplace_materials add column if not exists review_count integer not null default 0`,
    `alter table marketplace_materials add column if not exists review_note text`,
    `alter table marketplace_materials add column if not exists reviewed_at timestamptz`,
    `alter table marketplace_materials add column if not exists reviewed_by uuid references users(id) on delete set null`,
    `update marketplace_materials set material_type = 'notes' where material_type = 'note'`,
    `update marketplace_materials set material_type = 'paper' where material_type = 'question_paper'`,
    `alter table marketplace_materials drop constraint if exists marketplace_materials_material_type_check`,
    `alter table marketplace_materials add constraint marketplace_materials_material_type_check check (material_type in ('assignment', 'notes', 'pdf', 'book', 'paper', 'course', 'other'))`,
    `alter table marketplace_materials drop constraint if exists marketplace_materials_access_type_check`,
    `alter table marketplace_materials add constraint marketplace_materials_access_type_check check (access_type in ('free', 'paid', 'subscription', 'premium'))`,
    `update marketplace_materials set access_type = case when price_paise > 0 then 'paid' else 'free' end where access_type is null or access_type = ''`,
    `create table if not exists download_history (
      id uuid primary key default gen_random_uuid(),
      user_id uuid not null references users(id) on delete cascade,
      material_id uuid references marketplace_materials(id) on delete set null,
      file_url text,
      downloaded_at timestamptz not null default now()
    )`,
    `create table if not exists material_entitlements (
      id uuid primary key default gen_random_uuid(),
      user_id uuid not null references users(id) on delete cascade,
      material_id uuid not null references marketplace_materials(id) on delete cascade,
      source text not null default 'purchase',
      stripe_checkout_session_id text,
      razorpay_payment_link_id text,
      expires_at timestamptz,
      created_at timestamptz not null default now(),
      unique (user_id, material_id)
    )`,
    `create index if not exists material_entitlements_user_idx on material_entitlements (user_id, material_id)`,
    `create table if not exists payments (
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
    )`,
    `alter table payments add column if not exists razorpay_payment_link_id text`,
    `alter table payments add column if not exists razorpay_payment_id text`,
    `update payments set razorpay_payment_link_id = stripe_checkout_session_id where razorpay_payment_link_id is null and stripe_checkout_session_id is not null`,
    `update payments set razorpay_payment_id = stripe_payment_intent_id where razorpay_payment_id is null and stripe_payment_intent_id is not null`,
    `alter table material_entitlements add column if not exists razorpay_payment_link_id text`,
    `update material_entitlements set razorpay_payment_link_id = stripe_checkout_session_id where razorpay_payment_link_id is null and stripe_checkout_session_id is not null`,
    `create index if not exists payments_user_status_created_idx on payments (user_id, status, created_at desc)`,
    `create unique index if not exists payments_razorpay_payment_link_unique_idx on payments (razorpay_payment_link_id) where razorpay_payment_link_id is not null and razorpay_payment_link_id <> ''`,
    `create index if not exists download_history_user_downloaded_idx on download_history (user_id, downloaded_at desc)`,
    `create extension if not exists pg_trgm`,
    `create index if not exists marketplace_materials_programme_course_idx on marketplace_materials (status, material_type, upper(programme), upper(course_code), created_at desc)`,
    `create index if not exists marketplace_materials_programme_semester_idx on marketplace_materials (status, upper(programme), semester, upper(course_code))`,
    `create index if not exists marketplace_materials_search_idx on marketplace_materials using gin (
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
    )`,
    `create index if not exists marketplace_materials_course_trgm_idx on marketplace_materials using gin (upper(course_code) gin_trgm_ops)`,
    `create index if not exists marketplace_materials_title_trgm_idx on marketplace_materials using gin (title gin_trgm_ops)`,
    `create table if not exists page_visits (
      id uuid primary key default gen_random_uuid(),
      path text not null,
      page_group text,
      referrer text,
      user_agent text,
      ip_address text,
      created_at timestamptz not null default now()
    )`,
    `create index if not exists page_visits_path_created_idx on page_visits (path, created_at desc)`,
    `create table if not exists contact_messages (
      id uuid primary key default gen_random_uuid(),
      user_id uuid references users(id) on delete set null,
      name text not null,
      email text not null,
      subject text not null,
      category text not null default 'general' check (category in ('general', 'assignment', 'payment', 'technical', 'account', 'other')),
      message text not null,
      status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
      priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
      admin_reply text,
      admin_replied_at timestamptz,
      admin_replied_by text,
      ip_address text,
      user_agent text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )`,
    `create index if not exists contact_messages_status_created_idx on contact_messages (status, created_at desc)`,
    `create index if not exists contact_messages_email_idx on contact_messages (email)`,
    `create extension if not exists vector`,
    `create table if not exists knowledge_chunks (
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
    )`,
    `create index if not exists knowledge_chunks_embedding_idx on knowledge_chunks using ivfflat (embedding vector_cosine_ops)`,
    `create table if not exists ai_cache (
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
    )`,
    `create index if not exists ai_cache_query_course_idx on ai_cache (query, course_code)`,
    `create table if not exists ai_generated_content (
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
    )`,
    `create index if not exists ai_generated_content_user_created_idx on ai_generated_content (user_id, created_at desc)`,
    `create index if not exists ai_generated_content_type_created_idx on ai_generated_content (content_type, created_at desc)`,
    ]
  }
}

export async function query<T = Record<string, unknown>>(sql: string, params: QueryValue[] = []) {
  const pool = await getPool()
  const client = await pool.connect()
  try {
    await runMigrations(client)
    return (await client.query(sql, params)) as QueryResult<T>
  } finally {
    client.release()
  }
}

export async function queryOptional<T = Record<string, unknown>>(sql: string, params: QueryValue[] = []) {
  if (!isDbEnabled()) {
    return null
  }

  try {
    return await query<T>(sql, params)
  } catch (error) {
    console.error('Database query failed:', error)
    return null
  }
}
