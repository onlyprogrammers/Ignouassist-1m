import { NextRequest, NextResponse } from 'next/server'
import { hashPassword, hashToken } from '@/lib/auth'
import { recordAccountActivity, revokeAllUserSessions } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const token = String(body.token || '')
  const email = String(body.email || '').trim().toLowerCase()
  const otp = String(body.otp || '').trim()
  const password = String(body.password || '')

  if ((!token && (!email || !otp)) || !password) {
    return NextResponse.json({ error: 'Reset token/OTP and new password are required' }, { status: 400 })
  }

  if (password.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
  }

  const result = await queryOptional<{
    id: string
    user_id: string
    attempts: number
    max_attempts: number
  }>(
    token
      ? `select id, user_id, attempts, max_attempts
         from auth_verifications
         where purpose = 'password_reset'
           and token_hash = $1
           and used_at is null
           and expires_at > now()
         limit 1`
      : `select id, user_id, attempts, max_attempts
         from auth_verifications
         where purpose = 'password_reset'
           and lower(target) = $1
           and otp_hash = $2
           and used_at is null
           and expires_at > now()
         order by created_at desc
         limit 1`,
    token ? [hashToken(token)] : [email, hashToken(otp)]
  )

  const row = result?.rows[0]
  if (!row) {
    if (email) {
      await queryOptional(
        `update auth_verifications
         set attempts = attempts + 1
         where purpose = 'password_reset'
           and lower(target) = $1
           and used_at is null
           and expires_at > now()`,
        [email]
      )
    }
    return NextResponse.json({ error: 'Invalid or expired reset request' }, { status: 400 })
  }

  if (row.attempts >= row.max_attempts) {
    return NextResponse.json({ error: 'Too many reset attempts. Please request a new link.' }, { status: 429 })
  }

  await queryOptional(`update auth_verifications set used_at = now() where id = $1`, [row.id])
  await queryOptional(
    `update users
     set password_hash = $2,
         account_status = case when account_status = 'unverified' then 'active' else account_status end,
         email_verified_at = coalesce(email_verified_at, now()),
         updated_at = now()
     where id = $1`,
    [row.user_id, hashPassword(password)]
  )
  await revokeAllUserSessions(row.user_id, 'password_reset')
  await recordAccountActivity(row.user_id, 'password_reset', request)

  return NextResponse.json({ success: true, message: 'Password reset successfully. Please sign in again.' })
}
