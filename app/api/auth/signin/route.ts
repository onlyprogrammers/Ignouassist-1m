import { NextRequest, NextResponse } from 'next/server'
import { createSessionToken, verifyPassword } from '@/lib/auth'
import { createAuthSession, recordAccountActivity, setSessionCookie } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const login = String(body.login || body.email || '').trim().toLowerCase()
    const password = String(body.password || '')

    if (!login || !password) {
      return NextResponse.json({ error: 'Email/enrollment and password are required' }, { status: 400 })
    }

    const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
    const demoPassword = process.env.ADMIN_DEMO_PASSWORD || 'admin123'

    if (login === demoEmail && password === demoPassword) {
      const response = NextResponse.json({
        success: true,
        user: { id: 'demo-admin', email: demoEmail, role: 'admin', verified: true },
      })
      setSessionCookie(
        response,
        createSessionToken({ userId: 'demo-admin', email: demoEmail, role: 'admin', verified: true }, 60 * 60 * 24),
        60 * 60 * 24
      )
      return response
    }

    const result = await queryOptional<{
      id: string
      email: string
      role: string
      password_hash: string | null
      account_status: string
      email_verified_at: string | null
    }>(
      `select id, email, role, password_hash, account_status, email_verified_at
       from users
       where lower(email) = $1
          or lower(coalesce(enrollment_number, '')) = $1
          or coalesce(phone, '') = $1
       limit 1`,
      [login]
    )

    const user = result?.rows[0]
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: 'Invalid login details' }, { status: 401 })
    }

    if (user.account_status !== 'active' || !user.email_verified_at) {
      await recordAccountActivity(user.id, 'login_blocked_unverified', request)
      return NextResponse.json(
        {
          error: 'Please verify your email before signing in.',
          verificationRequired: true,
          email: user.email,
        },
        { status: 403 }
      )
    }

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email, role: user.role, verified: true },
    })

    const { token } = await createAuthSession({ id: user.id, email: user.email, role: user.role, verified: true }, request)
    setSessionCookie(response, token)

    return response
  } catch (error) {
    console.error('Signin failed:', error)
    return NextResponse.json({ error: 'Signin failed. Check database setup.' }, { status: 500 })
  }
}
