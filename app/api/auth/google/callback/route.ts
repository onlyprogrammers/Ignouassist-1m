import { NextRequest, NextResponse } from 'next/server'
import { readTemporaryToken } from '@/lib/auth'
import { createAuthSession, setSessionCookie } from '@/lib/auth-server'
import { getGoogleOAuthRedirectUri, isGoogleOAuthConfigured } from '@/lib/google-auth'
import { upsertGoogleUser, userRowToAuthUser } from '@/lib/users'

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

    const user = await upsertGoogleUser(identity)
    if (!user) {
      throw new Error('Google account could not be saved')
    }

    const returnTo = state.returnTo?.startsWith('/') && !state.returnTo.startsWith('//') ? state.returnTo : '/'
    const { token } = await createAuthSession(userRowToAuthUser(user), request)

    const profileRedirect = user.enrollment_number
      ? new URL(returnTo, request.url)
      : new URL(`/profile/update?googleEnrollmentRequired=1&returnTo=${encodeURIComponent(returnTo)}`, request.url)

    const response = NextResponse.redirect(profileRedirect)
    setSessionCookie(response, token)
    return response
  } catch (error) {
    console.error('Google login failed:', error)
    return NextResponse.redirect(new URL('/signin?error=google_failed', request.url))
  }
}
