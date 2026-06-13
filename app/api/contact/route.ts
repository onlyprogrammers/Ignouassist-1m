import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

const VALID_CATEGORIES = ['general', 'assignment', 'payment', 'technical', 'account', 'other'] as const
const VALID_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const

type Category = (typeof VALID_CATEGORIES)[number]
type Priority = (typeof VALID_PRIORITIES)[number]

function sanitize(value: string, maxLength = 1000): string {
  return value.trim().slice(0, maxLength)
}

/** POST /api/contact  — submit a support message */
export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const {
    name,
    email,
    subject,
    message,
    category = 'general',
    priority = 'normal',
  } = body as Record<string, unknown>

  // ── Validation ─────────────────────────────────────────────────────────────
  if (typeof name !== 'string' || name.trim().length < 2) {
    return NextResponse.json({ error: 'Name must be at least 2 characters' }, { status: 400 })
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return NextResponse.json({ error: 'A valid email address is required' }, { status: 400 })
  }
  if (typeof subject !== 'string' || subject.trim().length < 3) {
    return NextResponse.json({ error: 'Subject must be at least 3 characters' }, { status: 400 })
  }
  if (typeof message !== 'string' || message.trim().length < 10) {
    return NextResponse.json({ error: 'Message must be at least 10 characters' }, { status: 400 })
  }
  if (!VALID_CATEGORIES.includes(category as Category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
  }
  if (!VALID_PRIORITIES.includes(priority as Priority)) {
    return NextResponse.json({ error: 'Invalid priority' }, { status: 400 })
  }

  // ── Optional: attach logged-in user ─────────────────────────────────────────
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const userId = session?.userId ?? null

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    ?? request.headers.get('x-real-ip')
    ?? null
  const userAgent = request.headers.get('user-agent') ?? null

  const result = await queryOptional<{ id: string }>(
    `insert into contact_messages
       (user_id, name, email, subject, category, message, priority, ip_address, user_agent)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     returning id`,
    [
      userId,
      sanitize(name, 100),
      sanitize(email, 254),
      sanitize(subject, 200),
      category as Category,
      sanitize(message, 4000),
      priority as Priority,
      ip,
      userAgent ? sanitize(userAgent, 500) : null,
    ]
  )

  if (!result) {
    // DB is disabled — still return success so the form works in dev
    return NextResponse.json({
      success: true,
      id: null,
      note: 'Message received (DB not enabled — not persisted)',
    })
  }

  return NextResponse.json({ success: true, id: result.rows[0]?.id ?? null }, { status: 201 })
}

/** GET /api/contact  — public status check for a specific ticket (by id + email) */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const id = searchParams.get('id')
  const email = searchParams.get('email')

  if (!id || !email) {
    return NextResponse.json({ error: 'Missing id or email' }, { status: 400 })
  }

  const result = await queryOptional<{
    id: string
    subject: string
    category: string
    status: string
    priority: string
    admin_reply: string | null
    created_at: string
    updated_at: string
  }>(
    `select id, subject, category, status, priority, admin_reply, created_at, updated_at
     from contact_messages
     where id = $1 and lower(email) = lower($2)`,
    [id, email]
  )

  if (!result?.rows?.length) {
    return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
  }

  return NextResponse.json({ ticket: result.rows[0] })
}
