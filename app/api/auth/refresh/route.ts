import { NextRequest, NextResponse } from 'next/server'
import { createSessionToken, hashToken, readSessionToken } from '@/lib/auth'
import {
  authUserToSessionPayload,
  getCurrentSession,
  SESSION_MAX_AGE_SECONDS,
  sessionPayloadToPublicUser,
  setSessionCookie,
} from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'
import { getUserById, userRowToAuthUser } from '@/lib/users'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const row = session.userId === 'demo-admin' ? null : await getUserById(session.userId)
  const payload = row
    ? authUserToSessionPayload(userRowToAuthUser(row), session.sessionId || '')
    : {
        userId: session.userId,
        email: session.email,
        role: session.role,
        sessionId: session.sessionId,
        verified: session.verified,
        firstName: session.firstName,
        lastName: session.lastName,
        programme: session.programme,
        enrollmentNumber: session.enrollmentNumber,
        authProvider: session.authProvider,
        photoUrl: session.photoUrl,
      }

  const token = createSessionToken(payload, SESSION_MAX_AGE_SECONDS)

  if (session.sessionId) {
    await queryOptional(
      `update user_sessions
       set token_hash = $2, expires_at = $3, last_seen_at = now()
       where id = $1 and revoked_at is null`,
      [session.sessionId, hashToken(token), new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000)]
    )
  }

  const refreshed = readSessionToken(token)
  const response = NextResponse.json({
    success: true,
    user: refreshed ? sessionPayloadToPublicUser(refreshed) : null,
  })
  setSessionCookie(response, token)
  return response
}
