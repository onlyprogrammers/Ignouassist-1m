import crypto from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { createSessionToken, hashToken, readSessionToken, SESSION_COOKIE, type SessionPayload } from '@/lib/auth'
import { queryOptional } from '@/lib/db'

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

export type AuthenticatedUser = {
  id: string
  email: string
  role: string
  verified?: boolean
}

function getClientIp(request: NextRequest) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    null
  )
}

function getUserAgent(request: NextRequest) {
  return request.headers.get('user-agent') || null
}

export function setSessionCookie(response: NextResponse, token: string, maxAge = SESSION_MAX_AGE_SECONDS) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  })
}

export async function recordAccountActivity(
  userId: string,
  eventType: string,
  request: NextRequest,
  metadata: Record<string, unknown> = {}
) {
  await queryOptional(
    `insert into account_activity (user_id, event_type, ip_address, user_agent, metadata)
     values ($1, $2, $3, $4, $5)`,
    [userId, eventType, getClientIp(request), getUserAgent(request), metadata]
  )
}

export async function createAuthSession(user: AuthenticatedUser, request: NextRequest, maxAge = SESSION_MAX_AGE_SECONDS) {
  const sessionId = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + maxAge * 1000)
  const token = createSessionToken(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      sessionId,
      verified: user.verified ?? true,
    },
    maxAge
  )

  await queryOptional(
    `insert into user_sessions
      (id, user_id, token_hash, ip_address, user_agent, expires_at)
     values ($1, $2, $3, $4, $5, $6)`,
    [sessionId, user.id, hashToken(token), getClientIp(request), getUserAgent(request), expiresAt]
  )

  await queryOptional(
    `update users
     set last_login_at = now(),
         last_login_ip = $2,
         last_login_user_agent = $3,
         updated_at = now()
     where id = $1`,
    [user.id, getClientIp(request), getUserAgent(request)]
  )

  await recordAccountActivity(user.id, 'login', request, { sessionId })
  return { token, sessionId, expiresAt }
}

export async function getCurrentSession(request: NextRequest): Promise<SessionPayload | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  const session = readSessionToken(token)
  if (!session) return null

  if (session.userId === 'demo-admin') {
    return session
  }

  if (!session.sessionId) {
    return session
  }

  const result = await queryOptional<{ id: string }>(
    `select id
     from user_sessions
     where id = $1
       and token_hash = $2
       and revoked_at is null
       and expires_at > now()
     limit 1`,
    [session.sessionId, hashToken(token || '')]
  )

  if (!result?.rows[0]) {
    return null
  }

  await queryOptional(`update user_sessions set last_seen_at = now() where id = $1`, [session.sessionId])
  return session
}

export async function revokeSession(sessionId: string, userId: string, reason = 'logout') {
  return queryOptional(
    `update user_sessions
     set revoked_at = now(), revoked_reason = $3
     where id = $1 and user_id = $2 and revoked_at is null`,
    [sessionId, userId, reason]
  )
}

export async function revokeAllUserSessions(userId: string, reason = 'security') {
  return queryOptional(
    `update user_sessions
     set revoked_at = now(), revoked_reason = $2
     where user_id = $1 and revoked_at is null`,
    [userId, reason]
  )
}
