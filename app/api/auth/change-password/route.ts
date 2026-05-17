import { NextRequest, NextResponse } from 'next/server'
import { hashPassword, SESSION_COOKIE, verifyPassword } from '@/lib/auth'
import { getCurrentSession, recordAccountActivity, revokeAllUserSessions } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session || session.userId === 'demo-admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const currentPassword = String(body.currentPassword || '')
  const newPassword = String(body.newPassword || '')

  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: 'Current and new password are required' }, { status: 400 })
  }

  if (newPassword.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 })
  }

  const result = await queryOptional<{ password_hash: string | null }>(
    `select password_hash from users where id = $1 limit 1`,
    [session.userId]
  )
  const user = result?.rows[0]

  if (!user?.password_hash || !verifyPassword(currentPassword, user.password_hash)) {
    return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 })
  }

  await queryOptional(`update users set password_hash = $2, updated_at = now() where id = $1`, [session.userId, hashPassword(newPassword)])
  await revokeAllUserSessions(session.userId, 'password_changed')
  await recordAccountActivity(session.userId, 'password_changed', request)

  const response = NextResponse.json({ success: true, message: 'Password changed. Please sign in again.' })
  response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 })
  return response
}
