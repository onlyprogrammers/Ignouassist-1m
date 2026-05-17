import { NextRequest, NextResponse } from 'next/server'
import { createSessionToken, verifyPassword } from '@/lib/auth'
import { createAuthSession, setSessionCookie } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'
import { userRowToAuthUser, type UserRow } from '@/lib/users'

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
        60 * 60 * 24,
      )
      return response
    }

    const result = await queryOptional<UserRow & { password_hash: string | null }>(
      `select id, first_name, last_name, email, phone, enrollment_number, programme, role,
              password_hash, account_status, email_verified_at, auth_provider
       from users
       where lower(email) = $1
          or lower(coalesce(enrollment_number, '')) = $1
          or coalesce(phone, '') = $1
       limit 1`,
      [login],
    )

    const user = result?.rows[0]
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: 'Invalid login details' }, { status: 401 })
    }

    if (user.account_status === 'suspended') {
      return NextResponse.json({ error: 'This account has been suspended. Contact support.' }, { status: 403 })
    }

    const authUser = userRowToAuthUser(user)
    const response = NextResponse.json({
      success: true,
      user: {
        id: authUser.id,
        email: authUser.email,
        role: authUser.role,
        verified: authUser.verified,
      },
    })

    const { token } = await createAuthSession(authUser, request)
    setSessionCookie(response, token)

    return response
  } catch (error) {
    console.error('Signin failed:', error)
    return NextResponse.json({ error: 'Signin failed. Check database setup.' }, { status: 500 })
  }
}
