import { NextRequest, NextResponse } from 'next/server'
import { createRandomToken, generateOtp, hashToken } from '@/lib/auth'
import { queryOptional } from '@/lib/db'
import { getAppBaseUrl, sendAuthMessage } from '@/lib/notifications'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const login = String(body.login || body.email || '').trim().toLowerCase()

  if (!login) {
    return NextResponse.json({ error: 'Email or mobile number is required' }, { status: 400 })
  }

  const userResult = await queryOptional<{ id: string; email: string }>(
    `select id, email
     from users
     where lower(email) = $1 or coalesce(phone, '') = $1
     limit 1`,
    [login]
  )
  const user = userResult?.rows[0]

  if (user) {
    const token = createRandomToken()
    const otp = generateOtp()
    const resetUrl = `${getAppBaseUrl()}/reset-password?token=${encodeURIComponent(token)}`
    await queryOptional(`update auth_verifications set used_at = now() where user_id = $1 and purpose = 'password_reset' and used_at is null`, [user.id])
    await queryOptional(
      `insert into auth_verifications
        (user_id, channel, purpose, target, token_hash, otp_hash, expires_at, resend_available_at)
       values ($1, 'email', 'password_reset', $2, $3, $4, $5, $6)`,
      [user.id, user.email.toLowerCase(), hashToken(token), hashToken(otp), new Date(Date.now() + 20 * 60 * 1000), new Date(Date.now() + 60 * 1000)]
    )
    await sendAuthMessage({
      to: user.email,
      subject: 'Reset your IGNOU Study Guide password',
      text: `Use this reset link: ${resetUrl}\n\nYour OTP is ${otp}. It expires in 20 minutes.`,
    })

    return NextResponse.json({
      success: true,
      message: 'If the account exists, a reset link has been sent.',
      devResetUrl: process.env.NODE_ENV !== 'production' ? resetUrl : undefined,
      devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
    })
  }

  return NextResponse.json({ success: true, message: 'If the account exists, a reset link has been sent.' })
}
