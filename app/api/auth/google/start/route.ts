import { NextRequest, NextResponse } from 'next/server'
import { createTemporaryToken } from '@/lib/auth'
import { getGoogleOAuthRedirectUri, isGoogleOAuthConfigured } from '@/lib/google-auth'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  if (!isGoogleOAuthConfigured()) {
    return NextResponse.redirect(new URL('/signin?error=google_not_configured', request.url))
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!.trim()
  const redirectUri = getGoogleOAuthRedirectUri(request.nextUrl.origin)
  const requestedReturnTo = request.nextUrl.searchParams.get('returnTo') || '/'
  const returnTo = requestedReturnTo.startsWith('/') && !requestedReturnTo.startsWith('//') ? requestedReturnTo : '/'
  const state = createTemporaryToken({ returnTo }, 10 * 60)
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.searchParams.set('client_id', clientId)
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', 'openid email profile')
  url.searchParams.set('state', state)
  url.searchParams.set('prompt', 'select_account')

  return NextResponse.redirect(url)
}
