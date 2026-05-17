import { NextRequest, NextResponse } from 'next/server'
import { hashToken } from '@/lib/auth'
import { createAuthSession, recordAccountActivity, setSessionCookie } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

async function verify(request: NextRequest, token?: string, email?: string, otp?: string) {
  const params = token
    ? [hashToken(token)]
    : [String(email || '').trim().toLowerCase(), hashToken(String(otp || '').trim())]

  const result = await queryOptional<{
    id: string
    user_id: string
    attempts: number
    max_attempts: number
    email: string
    role: string
  }>(
    token
      ? `select v.id, v.user_id, v.attempts, v.max_attempts, u.email, u.role
         from auth_verifications v
         join users u on u.id = v.user_id
         where v.purpose = 'signup'
           and v.token_hash = $1
           and v.used_at is null
           and v.expires_at > now()
         limit 1`
      : `select v.id, v.user_id, v.attempts, v.max_attempts, u.email, u.role
         from auth_verifications v
         join users u on u.id = v.user_id
         where v.purpose = 'signup'
           and lower(v.target) = $1
           and v.otp_hash = $2
           and v.used_at is null
           and v.expires_at > now()
         order by v.created_at desc
         limit 1`,
    params
  )

  const row = result?.rows[0]
  if (!row) {
    if (email) {
      await queryOptional(
        `update auth_verifications
         set attempts = attempts + 1
         where purpose = 'signup'
           and lower(target) = $1
           and used_at is null
           and expires_at > now()`,
        [email.trim().toLowerCase()]
      )
    }
    return NextResponse.json({ error: 'Invalid or expired verification request' }, { status: 400 })
  }

  if (row.attempts >= row.max_attempts) {
    return NextResponse.json({ error: 'Too many verification attempts. Please request a new code.' }, { status: 429 })
  }

  await queryOptional(`update auth_verifications set used_at = now() where id = $1`, [row.id])
  await queryOptional(
    `update users
     set account_status = 'active',
         email_verified_at = coalesce(email_verified_at, now()),
         updated_at = now()
     where id = $1`,
    [row.user_id]
  )
  await recordAccountActivity(row.user_id, 'email_verified', request)

  const response = NextResponse.json({ success: true, user: { id: row.user_id, email: row.email, role: row.role, verified: true } })
  const { token: sessionToken } = await createAuthSession({ id: row.user_id, email: row.email, role: row.role, verified: true }, request)
  setSessionCookie(response, sessionToken)
  return response
}

export async function GET(request: NextRequest) {
  return verify(request, request.nextUrl.searchParams.get('token') || undefined)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  return verify(request, String(body.token || '') || undefined, String(body.email || ''), String(body.otp || ''))
}
