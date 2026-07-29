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
const DEFAULT_QUERY_TIMEOUT_MS = Number(process.env.PG_QUERY_TIMEOUT_MS || 30000)
const DEFAULT_IDLE_TIMEOUT_MS = Number(process.env.PG_IDLE_TIMEOUT_MS || 60000)
const DEFAULT_POOL_MAX = Number(process.env.PG_POOL_MAX || 20)
const DEFAULT_POOL_MIN = Number(process.env.PG_POOL_MIN || 2)

const globalForDb = globalThis as typeof globalThis & {
  pgPool?: Pool
  dbMigrationsDone?: boolean
  lastConnectionFailure?: number
  failureCount?: number
}

export function isDbEnabled() {
  return process.env.IGNOU_DB_ENABLED === 'true' || Boolean(process.env.DATABASE_URL)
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

async function buildPoolConfig() {
  const ssl = getSslConfig()

  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl,
      max: DEFAULT_POOL_MAX,
      min: DEFAULT_POOL_MIN,
      idleTimeoutMillis: DEFAULT_IDLE_TIMEOUT_MS,
      connectionTimeoutMillis: DEFAULT_QUERY_TIMEOUT_MS,
      statement_timeout: DEFAULT_QUERY_TIMEOUT_MS,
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
    max: DEFAULT_POOL_MAX,
    min: DEFAULT_POOL_MIN,
    idleTimeoutMillis: DEFAULT_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: DEFAULT_QUERY_TIMEOUT_MS,
    statement_timeout: DEFAULT_QUERY_TIMEOUT_MS,
  }
}

export async function getPool(): Promise<Pool> {
  if (!isDbEnabled()) {
    throw new Error('Database is not enabled. Set IGNOU_DB_ENABLED=true and RDS/DATABASE env vars.')
  }

  if (!globalForDb.pgPool) {
    try {
      const { Pool } = require('pg') as typeof import('pg')
      const poolConfig = await buildPoolConfig()
      globalForDb.pgPool = new Pool(poolConfig)
      
      // Set up error handlers for connection issues
      globalForDb.pgPool.on('error', (err: Error) => {
        console.error('[db] Unexpected pool error:', err)
      })
      
      // Run migrations asynchronously in the background (non-blocking) - but only at runtime, not during build
      if (!globalForDb.dbMigrationsDone && !isBuildPhase()) {
        // Fire and forget - don't await, don't block pool initialization
        runMigrationsInBackground().catch((err) => {
          console.error('[db] Background migrations failed:', err)
        })
      }
    } catch (err) {
      console.error('[db] Failed to initialize pool:', err)
      // During build, if we can't connect, that's okay - just skip
      if (isBuildPhase()) {
        console.warn('[db] Skipping pool initialization during build phase')
        // Return a dummy pool-like object that will handle queries gracefully
        globalForDb.pgPool = {
          connect: async () => {
            throw new Error('Database not available during build')
          },
          query: async () => {
            throw new Error('Database not available during build')
          },
        } as any
      } else {
        throw err
      }
    }
  }

  return globalForDb.pgPool
}

async function runMigrationsInBackground() {
  // Give the pool a moment to initialize
  await new Promise(resolve => setTimeout(resolve, 100))
  
  if (globalForDb.dbMigrationsDone) return
  
  try {
    const pool = globalForDb.pgPool
    if (!pool) return
    
    const client = await pool.connect()
    try {
      await runMigrations(client)
    } finally {
      client.release()
    }
  } catch (error) {
    console.error('[db] Background migrations error:', error)
  }
}

function trackConnectionFailure() {
  globalForDb.failureCount = (globalForDb.failureCount || 0) + 1
  globalForDb.lastConnectionFailure = Date.now()
}

function resetConnectionFailures() {
  globalForDb.failureCount = 0
  globalForDb.lastConnectionFailure = undefined
}

function isBuildPhase(): boolean {
  // Check if we're in Next.js build phase (Vercel builds, `next build`, etc.)
  return (
    process.env.NEXT_PHASE === 'phase-production-build' ||
    process.env.NEXT_PHASE === 'phase-export' ||
    process.env.NEXT_PHASE === 'phase-development' && process.env.npm_lifecycle_event === 'build'
  )
}

function isPoolHealthy(): boolean {
  const now = Date.now()
  const lastFailure = globalForDb.lastConnectionFailure
  const failureCount = globalForDb.failureCount || 0
  
  // If more than 5 failures in the last 10 seconds, pool is unhealthy
  if (failureCount > 5 && lastFailure && (now - lastFailure) < 10000) {
    return false
  }
  
  return true
}

function loadSchemaSql() {
  const schemaPath = path.join(process.cwd(), 'db', 'schema.sql')
  return fs.readFileSync(schemaPath, 'utf8')
}

async function runMigrations(client: PoolClient) {
  if (globalForDb.dbMigrationsDone) return

  const schemaSql = loadSchemaSql()

  try {
    await client.query(schemaSql)
    console.log('Database schema initialized from db/schema.sql')
  } catch (error) {
    console.error('Database schema initialization from db/schema.sql failed:', error)
  }

  const statements = [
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
      expires_at timestamptz,
      created_at timestamptz not null default now(),
      unique (user_id, material_id)
    )`,
    `create index if not exists material_entitlements_user_idx on material_entitlements (user_id, material_id)`,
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

  for (const statement of statements) {
    try {
      await client.query(statement)
    } catch (error) {
      console.error('Database migration skipped:', error)
    }
  }

  globalForDb.dbMigrationsDone = true
}

const QUERY_RETRY_ATTEMPTS = 3
const QUERY_RETRY_DELAY_MS = 100

export async function query<T = Record<string, unknown>>(sql: string, params: QueryValue[] = []) {
  let lastError: Error | null = null
  
  for (let attempt = 1; attempt <= QUERY_RETRY_ATTEMPTS; attempt++) {
    const pool = await getPool()
    let client
    
    try {
      client = await pool.connect()
      const result = (await client.query(sql, params)) as QueryResult<T>
      // Success - reset failure counter
      resetConnectionFailures()
      return result
    } catch (error) {
      lastError = error as Error
      trackConnectionFailure()
      
      const errorMsg = String((error as Error)?.message || '')
      console.error(`[db] Query attempt ${attempt}/${QUERY_RETRY_ATTEMPTS} failed:`, {
        message: errorMsg,
        sql: sql.substring(0, 100),
      })
      
      // If it's a connection error and we have retries left, wait and retry
      const isConnectionError = 
        errorMsg.includes('timeout') || 
        errorMsg.includes('terminated') || 
        errorMsg.includes('ECONNREFUSED') ||
        errorMsg.includes('ENOTFOUND')
      
      if (isConnectionError && attempt < QUERY_RETRY_ATTEMPTS) {
        // Exponential backoff: 100ms, 200ms, 400ms
        const delay = QUERY_RETRY_DELAY_MS * Math.pow(2, attempt - 1)
        await new Promise(resolve => setTimeout(resolve, delay))
        continue
      }
      
      // For non-connection errors or last attempt, throw immediately
      if (!isConnectionError) {
        throw error
      }
    } finally {
      if (client) {
        try {
          client.release()
        } catch (e) {
          console.error('[db] Error releasing client:', e)
        }
      }
    }
  }
  
  throw lastError || new Error('Query failed after retries')
}

export async function queryOptional<T = Record<string, unknown>>(sql: string, params: QueryValue[] = []) {
  if (!isDbEnabled()) {
    return null
  }

  try {
    return await query<T>(sql, params)
  } catch (error) {
    // Log but don't throw - this is an optional query
    const errorMsg = String((error as Error)?.message || '')
    if (errorMsg.includes('timeout') || errorMsg.includes('terminated')) {
      console.warn('[db] Optional query connection failed (will retry on next attempt):', {
        message: errorMsg,
        sql: (typeof sql === 'string' ? sql.substring(0, 100) : 'unknown'),
      })
    } else {
      console.error('[db] Optional query failed:', error)
    }
    return null
  }
}
