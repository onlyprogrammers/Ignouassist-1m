import { NextRequest, NextResponse } from 'next/server'
import { createRandomToken, generateOtp, hashToken } from '@/lib/auth'
import { queryOptional } from '@/lib/db'
import { getAppBaseUrl, sendAuthMessage } from '@/lib/notifications'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const email = String(body.email || '').trim().toLowerCase()

  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 })
  }

  const userResult = await queryOptional<{ id: string; account_status: string; email_verified_at: string | null }>(
    `select id, account_status, email_verified_at from users where lower(email) = $1 limit 1`,
    [email]
  )
  const user = userResult?.rows[0]

  if (!user || user.email_verified_at || user.account_status === 'active') {
    return NextResponse.json({ success: true, message: 'If verification is needed, a new code has been sent.' })
  }

  const cooldown = await queryOptional<{ resend_available_at: string | null }>(
    `select resend_available_at
     from auth_verifications
     where user_id = $1 and purpose = 'signup' and used_at is null
     order by created_at desc
     limit 1`,
    [user.id]
  )
  const resendAt = cooldown?.rows[0]?.resend_available_at
  if (resendAt && new Date(resendAt).getTime() > Date.now()) {
    return NextResponse.json({ error: 'Please wait before requesting another verification code.' }, { status: 429 })
  }

  const token = createRandomToken()
  const otp = generateOtp()
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000)
  await queryOptional(`update auth_verifications set used_at = now() where user_id = $1 and purpose = 'signup' and used_at is null`, [user.id])
  await queryOptional(
    `insert into auth_verifications
      (user_id, channel, purpose, target, token_hash, otp_hash, expires_at, resend_available_at)
     values ($1, 'email', 'signup', $2, $3, $4, $5, $6)`,
    [user.id, email, hashToken(token), hashToken(otp), expiresAt, new Date(Date.now() + 60 * 1000)]
  )

  const verificationUrl = `${getAppBaseUrl()}/verify-email?token=${encodeURIComponent(token)}`
  await sendAuthMessage({
    to: email,
    subject: 'Verify your IGNOU Study Guide account',
    text: `Use this verification link: ${verificationUrl}\n\nYour OTP is ${otp}. It expires in 30 minutes.`,
  })

  return NextResponse.json({
    success: true,
    message: 'Verification sent.',
    devVerificationUrl: process.env.NODE_ENV !== 'production' ? verificationUrl : undefined,
    devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
  })
}
