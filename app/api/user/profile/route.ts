import { NextRequest, NextResponse } from 'next/server'
import { createSessionToken, hashToken } from '@/lib/auth'
import {
  authUserToSessionPayload,
  getCurrentSession,
  SESSION_MAX_AGE_SECONDS,
  setSessionCookie,
} from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'
import { getUserById, userRowToAuthUser } from '@/lib/users'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const session = await getCurrentSession(request)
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
        photoUrl: null,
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
    account_status: string
    email_verified_at: string | null
    photo_url: string | null
    auth_provider: string | null
    created_at: string
  }>(
    `select id, first_name, last_name, email, phone, enrollment_number, programme, role, account_status, email_verified_at, photo_url, created_at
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
      authProvider: row.auth_provider || null,
      photoUrl: row.photo_url || null,
      accountStatus: row.account_status,
      emailVerifiedAt: row.email_verified_at,
      createdAt: row.created_at,
    },
  })
}

export async function PATCH(request: NextRequest) {
  const session = await getCurrentSession(request)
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

  const existing = await queryOptional<{ id: string }>(
    `select id from users
     where id <> $1
       and (
         ($2 <> '' and phone = $2)
         or ($3 <> '' and lower(coalesce(enrollment_number, '')) = lower($3))
       )
     limit 1`,
    [session.userId, phone, enrollmentNumber]
  )

  if (existing?.rows[0]) {
    return NextResponse.json({ error: 'Another account already uses this mobile or enrollment number' }, { status: 409 })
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

  const row = await getUserById(session.userId)
  const response = NextResponse.json({ success: true })

  if (row && session.sessionId) {
    const token = createSessionToken(
      authUserToSessionPayload(userRowToAuthUser(row), session.sessionId),
      SESSION_MAX_AGE_SECONDS,
    )
    await queryOptional(
      `update user_sessions
       set token_hash = $2, last_seen_at = now()
       where id = $1 and revoked_at is null`,
      [session.sessionId, hashToken(token)],
    )
    setSessionCookie(response, token)
  }

  return response
}
