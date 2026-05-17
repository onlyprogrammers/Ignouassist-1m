import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { recordAccountActivity, revokeSession } from '@/lib/auth-server'

export async function POST(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  if (session?.sessionId) {
    await revokeSession(session.sessionId, session.userId, 'logout')
    await recordAccountActivity(session.userId, 'logout', request, { sessionId: session.sessionId })
  }

  const response = NextResponse.json({ success: true })
  response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 })
  return response
}
