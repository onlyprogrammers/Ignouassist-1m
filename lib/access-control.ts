import { NextRequest, NextResponse } from 'next/server'
import type { SessionPayload } from '@/lib/auth'
import { getCurrentSession, getValidatedSession } from '@/lib/auth-server'

export type AccessResult = {
  session: SessionPayload | null
  error: NextResponse | null
}

export function isAdminSession(session: SessionPayload | null) {
  if (!session) return false

  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return session.role === 'admin' || session.email.toLowerCase() === demoEmail
}

export async function requireUser(
  request: NextRequest,
  options: { validate?: boolean } = {},
): Promise<AccessResult> {
  const session = options.validate
    ? await getValidatedSession(request)
    : await getCurrentSession(request)

  if (!session) {
    return {
      session: null,
      error: NextResponse.json({ error: 'Sign in is required.' }, { status: 401 }),
    }
  }

  return { session, error: null }
}

export async function requireAdmin(request: NextRequest): Promise<AccessResult> {
  const access = await requireUser(request, { validate: true })
  if (access.error) return access

  if (!isAdminSession(access.session)) {
    return {
      session: null,
      error: NextResponse.json({ error: 'Admin access is required.' }, { status: 403 }),
    }
  }

  return access
}
