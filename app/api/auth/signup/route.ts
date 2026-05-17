import { NextRequest, NextResponse } from 'next/server'
import { createRandomToken, generateOtp, hashPassword, hashToken } from '@/lib/auth'
import { recordAccountActivity } from '@/lib/auth-server'
import { query, queryOptional } from '@/lib/db'
import { getAppBaseUrl, sendAuthMessage } from '@/lib/notifications'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const firstName = String(body.firstName || '').trim()
    const lastName = String(body.lastName || '').trim()
    const email = String(body.email || '').trim().toLowerCase()
    const phone = String(body.phone || '').trim()
    const enrollmentNumber = String(body.enrollmentNumber || '').trim()
    const programme = String(body.programme || '').trim()
    const password = String(body.password || '')

    if (!firstName || !email || !password) {
      return NextResponse.json({ error: 'Name, email and password are required' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
    }

    const existing = await queryOptional<{ id: string }>(
      `select id from users
       where lower(email) = $1
          or ($2 <> '' and phone = $2)
          or ($3 <> '' and lower(coalesce(enrollment_number, '')) = lower($3))
       limit 1`,
      [email, phone, enrollmentNumber]
    )

    if (existing?.rows[0]) {
      return NextResponse.json({ error: 'Account already exists for this email, mobile, or enrollment number' }, { status: 409 })
    }

    const result = await query<{ id: string; role: string }>(
      `insert into users
        (first_name, last_name, email, phone, enrollment_number, programme, password_hash, account_status)
       values ($1, $2, $3, $4, $5, $6, $7, 'unverified')
       returning id, role`,
      [
        firstName,
        lastName || null,
        email,
        phone || null,
        enrollmentNumber || null,
        programme || null,
        hashPassword(password),
      ]
    )

    const user = result.rows[0]
    const token = createRandomToken()
    const otp = generateOtp()
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000)
    await queryOptional(
      `insert into auth_verifications
        (user_id, channel, purpose, target, token_hash, otp_hash, expires_at, resend_available_at)
       values ($1, 'email', 'signup', $2, $3, $4, $5, $6)`,
      [
        user.id,
        email,
        hashToken(token),
        hashToken(otp),
        expiresAt,
        new Date(Date.now() + 60 * 1000),
      ]
    )

    const verificationUrl = `${getAppBaseUrl()}/verify-email?token=${encodeURIComponent(token)}`
    await sendAuthMessage({
      to: email,
      subject: 'Verify your IGNOU Study Guide account',
      text: `Use this verification link: ${verificationUrl}\n\nYour OTP is ${otp}. It expires in 30 minutes.`,
    })
    await recordAccountActivity(user.id, 'signup_created', request)

    return NextResponse.json({
      success: true,
      verificationRequired: true,
      message: 'Account created. Please verify your email to sign in.',
      devVerificationUrl: process.env.NODE_ENV !== 'production' ? verificationUrl : undefined,
      devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined,
      user: { id: user.id, email, role: user.role, verified: false },
    })
  } catch (error: any) {
    if (error?.code === '23505') {
      return NextResponse.json({ error: 'Account already exists for this email, mobile, or enrollment number' }, { status: 409 })
    }

    console.error('Signup failed:', error)
    return NextResponse.json({ error: 'Signup failed. Check database setup.' }, { status: 500 })
  }
}
