import { getRdsAuthToken } from '@/lib/rds-auth-token'
import fs from 'fs'
import path from 'path'

export type QueryValue = string | number | boolean | null | Date | Record<string, unknown> | unknown[]

export type DbMaterial = {
  id: string
  title: string
  description: string | null
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  price_paise: number
  currency: string
  file_url: string
  preview_url: string | null
  seller_name: string | null
  status: string
  created_at: string
}

const DEFAULT_RDS_HOST = 'database-1.c3qckuwyatfg.ap-south-1.rds.amazonaws.com'
const DEFAULT_RDS_REGION = 'ap-south-1'
const DEFAULT_QUERY_TIMEOUT_MS = Number(process.env.PG_QUERY_TIMEOUT_MS || 3000)

export function isDbEnabled() {
  return process.env.IGNOU_DB_ENABLED === 'true' || Boolean(process.env.DATABASE_URL)
}

function getDbConfig() {
  const region = process.env.AWS_REGION || process.env.RDS_REGION || DEFAULT_RDS_REGION
  const host = process.env.RDS_HOST || process.env.PGHOST || DEFAULT_RDS_HOST
  const user = process.env.RDS_USER || process.env.PGUSER || 'postgres'
  const database = process.env.RDS_DATABASE || process.env.PGDATABASE || 'postgres'
  const port = Number(process.env.RDS_PORT || process.env.PGPORT || 5432)

  return { region, host, user, database, port }
}

async function createClient() {
  const { Client } = require('pg')
  const ssl = getSslConfig()

  if (process.env.DATABASE_URL) {
    return new Client({
      connectionString: process.env.DATABASE_URL,
      ssl,
      connectionTimeoutMillis: DEFAULT_QUERY_TIMEOUT_MS,
      query_timeout: DEFAULT_QUERY_TIMEOUT_MS,
      statement_timeout: DEFAULT_QUERY_TIMEOUT_MS,
    })
  }

  const { region, host, user, database, port } = getDbConfig()
  let password = process.env.RDS_PASSWORD || process.env.PGPASSWORD || ''

  if (!password && process.env.RDS_USE_IAM === 'true') {
    password = await getRdsAuthToken({ region, host, port, user })
  }

  if (!password) {
    throw new Error('Missing database password. Set RDS_PASSWORD, PGPASSWORD, DATABASE_URL, or RDS_USE_IAM=true.')
  }

  return new Client({
    host,
    port,
    database,
    user,
    password,
    ssl,
    connectionTimeoutMillis: DEFAULT_QUERY_TIMEOUT_MS,
    query_timeout: DEFAULT_QUERY_TIMEOUT_MS,
    statement_timeout: DEFAULT_QUERY_TIMEOUT_MS,
  })
}

function getSslConfig() {
  if (process.env.PGSSL === 'false') {
    return undefined
  }

  const caPath = process.env.PGSSL_CA_PATH || process.env.RDS_CA_PATH || './global-bundle.pem'
  const absoluteCaPath = path.isAbsolute(caPath) ? caPath : path.join(process.cwd(), caPath)

  if (fs.existsSync(absoluteCaPath)) {
    return {
      rejectUnauthorized: true,
      ca: fs.readFileSync(absoluteCaPath, 'utf8'),
    }
  }

  return { rejectUnauthorized: false }
}

export async function query<T = Record<string, unknown>>(sql: string, params: QueryValue[] = []) {
  if (!isDbEnabled()) {
    throw new Error('Database is not enabled. Set IGNOU_DB_ENABLED=true and RDS/DATABASE env vars.')
  }

  const client = await createClient()
  await client.connect()

  try {
    return await client.query(sql, params) as { rows: T[]; rowCount: number }
  } finally {
    await client.end()
  }
}

let migrationDone = false

async function runMigrations() {
  if (migrationDone) return
  migrationDone = true

  const statements = [
    `alter table users alter column password_hash drop not null`,
    `alter table users add column if not exists account_status text not null default 'active'`,
    `alter table users add column if not exists email_verified_at timestamptz`,
    `alter table users add column if not exists phone_verified_at timestamptz`,
    `alter table users add column if not exists auth_provider text not null default 'credentials'`,
    `alter table users add column if not exists google_sub text unique`,
    `alter table users add column if not exists last_login_at timestamptz`,
    `alter table users add column if not exists last_login_ip text`,
    `alter table users add column if not exists last_login_user_agent text`,
    `update users set account_status = 'active' where account_status is null`,
    `create unique index if not exists users_phone_unique_idx on users (phone) where phone is not null and phone <> ''`,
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
    `create table if not exists download_history (
      id uuid primary key default gen_random_uuid(),
      user_id uuid not null references users(id) on delete cascade,
      material_id uuid references marketplace_materials(id) on delete set null,
      file_url text,
      downloaded_at timestamptz not null default now()
    )`,
  ]

  for (const statement of statements) {
    try {
      await query(statement)
    } catch (error) {
      console.error('Database migration skipped:', error)
    }
  }
}

export async function queryOptional<T = Record<string, unknown>>(sql: string, params: QueryValue[] = []) {
  if (!isDbEnabled()) {
    return null
  }

  await runMigrations()

  try {
    return await query<T>(sql, params)
  } catch (error) {
    console.error('Database query failed:', error)
    return null
  }
}
