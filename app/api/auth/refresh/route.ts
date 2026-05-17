import { NextRequest, NextResponse } from 'next/server'
import { createSessionToken, hashToken } from '@/lib/auth'
import { getCurrentSession, SESSION_MAX_AGE_SECONDS, setSessionCookie } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const token = createSessionToken(
    {
      userId: session.userId,
      email: session.email,
      role: session.role,
      sessionId: session.sessionId,
      verified: session.verified,
    },
    SESSION_MAX_AGE_SECONDS
  )

  if (session.sessionId) {
    await queryOptional(
      `update user_sessions
       set token_hash = $2, expires_at = $3, last_seen_at = now()
       where id = $1 and revoked_at is null`,
      [session.sessionId, hashToken(token), new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000)]
    )
  }

  const response = NextResponse.json({ success: true })
  setSessionCookie(response, token)
  return response
}
