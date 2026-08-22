import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE } from '@/lib/auth'
import { getCurrentSession, recordAccountActivity, revokeSession } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session || session.userId === 'demo-admin') {
    return NextResponse.json({ sessions: [] })
  }

  const result = await queryOptional<{
    id: string
    ip_address: string | null
    user_agent: string | null
    created_at: string
    last_seen_at: string
    expires_at: string
  }>(
    `select id, ip_address, user_agent, created_at, last_seen_at, expires_at
     from user_sessions
     where user_id = $1 and revoked_at is null and expires_at > now()
     order by last_seen_at desc`,
    [session.userId]
  )

  return NextResponse.json({
    sessions: (result?.rows || []).map((row: {
      id: string
      ip_address: string | null
      user_agent: string | null
      created_at: string
      last_seen_at: string
      expires_at: string
    }) => ({
      ...row,
      current: row.id === session.sessionId,
    })),
  })
}

export async function DELETE(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session || session.userId === 'demo-admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const sessionId = String(body.sessionId || '')
  if (!sessionId) {
    return NextResponse.json({ error: 'Session id is required' }, { status: 400 })
  }

  await revokeSession(sessionId, session.userId, sessionId === session.sessionId ? 'logout' : 'device_logout')
  await recordAccountActivity(session.userId, 'session_revoked', request, { sessionId })

  const response = NextResponse.json({ success: true })
  if (sessionId === session.sessionId) {
    response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 })
  }
  return response
}
