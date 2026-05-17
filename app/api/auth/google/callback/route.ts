import { NextRequest, NextResponse } from 'next/server'
import { readTemporaryToken } from '@/lib/auth'
import { createAuthSession, recordAccountActivity, setSessionCookie } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'
import { getGoogleOAuthRedirectUri, isGoogleOAuthConfigured } from '@/lib/google-auth'

export const runtime = 'nodejs'

type GoogleState = {
  returnTo?: string
}

type GoogleIdentity = {
  sub: string
  email: string
  email_verified?: boolean
  given_name?: string
  family_name?: string
  name?: string
  aud: string
}

async function exchangeCode(code: string, redirectUri: string) {
  if (!isGoogleOAuthConfigured()) {
    throw new Error('Google OAuth is not configured')
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!.trim()
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!.trim()

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  if (!response.ok) {
    throw new Error('Google token exchange failed')
  }

  return response.json() as Promise<{ id_token: string }>
}

async function verifyIdentity(idToken: string) {
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`)
  if (!response.ok) {
    throw new Error('Google identity verification failed')
  }
  const identity = await response.json() as GoogleIdentity
  if (identity.aud !== process.env.GOOGLE_CLIENT_ID || !identity.email || !identity.sub) {
    throw new Error('Google identity is not valid for this app')
  }
  return identity
}

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get('code')
    const stateToken = request.nextUrl.searchParams.get('state')
    const state = readTemporaryToken<GoogleState>(stateToken)

    if (!code || !state) {
      return NextResponse.redirect(new URL('/signin?error=google_state', request.url))
    }

    const redirectUri = getGoogleOAuthRedirectUri(request.nextUrl.origin)
    const tokenResponse = await exchangeCode(code, redirectUri)
    const identity = await verifyIdentity(tokenResponse.id_token)
    if (!identity.email_verified) {
      return NextResponse.redirect(new URL('/signin?error=google_email_unverified', request.url))
    }

    const email = identity.email.toLowerCase()
    const existing = await queryOptional<{
      id: string
      email: string
      role: string
      account_status: string
    }>(
      `select id, email, role, account_status
       from users
       where google_sub = $1 or lower(email) = $2
       limit 1`,
      [identity.sub, email]
    )

    let user = existing?.rows[0]
    if (user) {
      await queryOptional(
        `update users
         set google_sub = coalesce(google_sub, $2),
             auth_provider = case when auth_provider = 'credentials' then 'credentials_google' else auth_provider end,
             account_status = 'active',
             email_verified_at = coalesce(email_verified_at, now()),
             updated_at = now()
         where id = $1`,
        [user.id, identity.sub]
      )
      user = { ...user, account_status: 'active' }
    } else {
      const created = await queryOptional<{ id: string; email: string; role: string; account_status: string }>(
        `insert into users
          (first_name, last_name, email, password_hash, role, account_status, email_verified_at, auth_provider, google_sub)
         values ($1, $2, $3, null, 'student', 'active', now(), 'google', $4)
         returning id, email, role, account_status`,
        [
          identity.given_name || identity.name?.split(' ')[0] || 'Student',
          identity.family_name || null,
          email,
          identity.sub,
        ]
      )
      user = created?.rows[0]
    }

    if (!user) {
      throw new Error('Google account could not be created')
    }

    const returnTo = state.returnTo?.startsWith('/') && !state.returnTo.startsWith('//') ? state.returnTo : '/'
    const response = NextResponse.redirect(new URL(returnTo, request.url))
    const { token } = await createAuthSession({ id: user.id, email: user.email, role: user.role, verified: true }, request)
    setSessionCookie(response, token)
    await recordAccountActivity(user.id, 'google_login', request)
    return response
  } catch (error) {
    console.error('Google login failed:', error)
    return NextResponse.redirect(new URL('/signin?error=google_failed', request.url))
  }
}
