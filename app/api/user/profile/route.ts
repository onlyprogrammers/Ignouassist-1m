import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (session.userId === 'demo-admin') {
    return NextResponse.json({
      user: {
        id: 'demo-admin',
        firstName: 'Admin',
        lastName: '',
        email: session.email,
        phone: null,
        enrollmentNumber: null,
        programme: null,
        role: session.role,
        createdAt: null,
      },
    })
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
     from users where id = $1 limit 1`,
    [session.userId]
  )

  const row = result?.rows[0]
  if (!row) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  return NextResponse.json({
    user: {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      phone: row.phone,
      enrollmentNumber: row.enrollment_number,
      programme: row.programme,
      role: row.role,
      createdAt: row.created_at,
    },
  })
}

export async function PATCH(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  if (!session || session.userId === 'demo-admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const firstName = String(body.firstName || '').trim()
  const lastName = String(body.lastName || '').trim()
  const phone = String(body.phone || '').trim()
  const programme = String(body.programme || '').trim()
  const enrollmentNumber = String(body.enrollmentNumber || '').trim()

  if (!firstName) {
    return NextResponse.json({ error: 'First name is required' }, { status: 400 })
  }

  const updated = await queryOptional<{ id: string }>(
    `update users
     set first_name = $1,
         last_name = $2,
         phone = $3,
         programme = $4,
         enrollment_number = $5,
         updated_at = now()
     where id = $6
     returning id`,
    [
      firstName,
      lastName || null,
      phone || null,
      programme || null,
      enrollmentNumber || null,
      session.userId,
    ]
  )

  if (!updated?.rows[0]) {
    return NextResponse.json({ error: 'Profile update failed' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
