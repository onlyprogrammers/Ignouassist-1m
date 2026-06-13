import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

const VALID_STATUSES = ['open', 'in_progress', 'resolved', 'closed'] as const
const VALID_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const

function isAdmin(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return session?.role === 'admin' || session?.email === demoEmail
}

function getAdminEmail(request: NextRequest): string {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  return session?.email ?? 'admin'
}

// ── GET /api/admin/support  ────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  const { searchParams } = request.nextUrl
  const status = searchParams.get('status') ?? 'all'
  const category = searchParams.get('category') ?? 'all'
  const search = searchParams.get('search') ?? ''
  const id = searchParams.get('id')

  // Single ticket detail
  if (id) {
    const result = await queryOptional<{
      id: string
      user_id: string | null
      name: string
      email: string
      subject: string
      category: string
      message: string
      status: string
      priority: string
      admin_reply: string | null
      admin_replied_at: string | null
      admin_replied_by: string | null
      ip_address: string | null
      created_at: string
      updated_at: string
    }>(
      `select id, user_id, name, email, subject, category, message, status, priority,
              admin_reply, admin_replied_at, admin_replied_by, ip_address, created_at, updated_at
       from contact_messages where id = $1`,
      [id]
    )
    if (!result?.rows?.length) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 })
    }
    return NextResponse.json({ ticket: result.rows[0] })
  }

  // List tickets with optional filters
  const conditions: string[] = []
  const params: (string | null)[] = []

  if (status !== 'all' && VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])) {
    conditions.push(`status = $${params.length + 1}`)
    params.push(status)
  }
  if (category !== 'all') {
    conditions.push(`category = $${params.length + 1}`)
    params.push(category)
  }
  if (search.trim()) {
    const like = `%${search.trim().toLowerCase()}%`
    conditions.push(`(lower(name) like $${params.length + 1} or lower(email) like $${params.length + 1} or lower(subject) like $${params.length + 1})`)
    params.push(like)
  }

  const where = conditions.length ? `where ${conditions.join(' and ')}` : ''

  const [listResult, countResult] = await Promise.all([
    queryOptional<{
      id: string
      name: string
      email: string
      subject: string
      category: string
      status: string
      priority: string
      has_reply: boolean
      created_at: string
      updated_at: string
    }>(
      `select id, name, email, subject, category, status, priority,
              (admin_reply is not null) as has_reply,
              created_at, updated_at
       from contact_messages
       ${where}
       order by
         case priority when 'urgent' then 1 when 'high' then 2 when 'normal' then 3 else 4 end,
         created_at desc
       limit 200`,
      params
    ),
    queryOptional<{
      open: string; in_progress: string; resolved: string; closed: string; total: string
    }>(
      `select
         count(*) filter (where status = 'open')::text as open,
         count(*) filter (where status = 'in_progress')::text as in_progress,
         count(*) filter (where status = 'resolved')::text as resolved,
         count(*) filter (where status = 'closed')::text as closed,
         count(*)::text as total
       from contact_messages`
    ),
  ])

  return NextResponse.json({
    tickets: listResult?.rows ?? [],
    counts: countResult?.rows[0] ?? { open: '0', in_progress: '0', resolved: '0', closed: '0', total: '0' },
  })
}

// ── PATCH /api/admin/support  ─────────────────────────────────────────────────
// Update status, priority, and/or send a reply
export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { id, status, priority, reply } = body as Record<string, unknown>

  if (typeof id !== 'string' || !id) {
    return NextResponse.json({ error: 'Missing ticket id' }, { status: 400 })
  }

  // Validate optional fields
  if (status !== undefined && !VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])) {
    return NextResponse.json({ error: 'Invalid status value' }, { status: 400 })
  }
  if (priority !== undefined && !VALID_PRIORITIES.includes(priority as typeof VALID_PRIORITIES[number])) {
    return NextResponse.json({ error: 'Invalid priority value' }, { status: 400 })
  }
  if (reply !== undefined && typeof reply !== 'string') {
    return NextResponse.json({ error: 'Reply must be a string' }, { status: 400 })
  }

  const sets: string[] = ['updated_at = now()']
  const params: (string | null)[] = []

  if (status !== undefined) {
    params.push(status as string)
    sets.push(`status = $${params.length}`)
  }
  if (priority !== undefined) {
    params.push(priority as string)
    sets.push(`priority = $${params.length}`)
  }
  if (typeof reply === 'string' && reply.trim()) {
    params.push(reply.trim().slice(0, 4000))
    sets.push(`admin_reply = $${params.length}`)
    params.push(new Date().toISOString())
    sets.push(`admin_replied_at = $${params.length}`)
    params.push(getAdminEmail(request))
    sets.push(`admin_replied_by = $${params.length}`)
    // Auto-mark as resolved when reply is sent (if still open/in_progress)
    if (status === undefined) {
      sets.push(`status = case when status in ('open', 'in_progress') then 'resolved' else status end`)
    }
  }

  params.push(id)
  const sql = `update contact_messages set ${sets.join(', ')} where id = $${params.length} returning id, status, priority, admin_reply, admin_replied_at, admin_replied_by, updated_at`

  const result = await queryOptional<{
    id: string; status: string; priority: string
    admin_reply: string | null; admin_replied_at: string | null
    admin_replied_by: string | null; updated_at: string
  }>(sql, params)

  if (!result?.rows?.length) {
    return NextResponse.json({ error: 'Ticket not found or DB unavailable' }, { status: 404 })
  }

  return NextResponse.json({ success: true, ticket: result.rows[0] })
}

// ── DELETE /api/admin/support?id=  ───────────────────────────────────────────
export async function DELETE(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  const id = request.nextUrl.searchParams.get('id')
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  await queryOptional(`delete from contact_messages where id = $1`, [id])

  return NextResponse.json({ success: true })
}
