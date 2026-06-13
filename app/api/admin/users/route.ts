import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

function isAdmin(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return session?.role === 'admin' || session?.email === demoEmail
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  const result = await queryOptional<{
    id: string
    first_name: string
    last_name: string | null
    email: string
    phone: string | null
    enrollment_number: string | null
    programme: string | null
    role: string
    created_at: string
  }>(
    `select id, first_name, last_name, email, phone, enrollment_number, programme, role, created_at
     from users order by created_at desc limit 100`
  )

  return NextResponse.json({ users: result?.rows || [] })
}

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

  const { id, role, account_status } = body as Record<string, unknown>

  if (typeof id !== 'string' || !id) {
    return NextResponse.json({ error: 'Missing user id' }, { status: 400 })
  }

  const sets: string[] = ['updated_at = now()']
  const params: (string | null)[] = []

  if (role !== undefined) {
    if (!['admin', 'student'].includes(role as string)) {
      return NextResponse.json({ error: 'Invalid role. Must be admin or student' }, { status: 400 })
    }
    params.push(role as string)
    sets.push(`role = $${params.length}`)
  }

  if (account_status !== undefined) {
    if (!['active', 'suspended', 'unverified'].includes(account_status as string)) {
      return NextResponse.json({ error: 'Invalid account_status' }, { status: 400 })
    }
    params.push(account_status as string)
    sets.push(`account_status = $${params.length}`)
  }

  if (sets.length === 1) {
    return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
  }

  params.push(id)
  const result = await queryOptional<{ id: string; role: string; account_status: string }>(
    `update users set ${sets.join(', ')} where id = $${params.length}
     returning id, role, account_status`,
    params
  )

  if (!result?.rows?.length) {
    return NextResponse.json({ error: 'User not found or DB unavailable' }, { status: 404 })
  }

  return NextResponse.json({ success: true, user: result.rows[0] })
}
