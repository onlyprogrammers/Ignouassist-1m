import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession, getValidatedSession } from '@/lib/auth-server'
import type { SessionPayload } from '@/lib/auth'

export type AccessResult =
  | { session: SessionPayload; response?: never }
  | { session?: never; response: NextResponse }

function isDemoAdmin(session: SessionPayload | null) {
  return session?.userId === 'demo-admin'
}

export function isAdminSession(session: SessionPayload | null) {
  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return Boolean(session && (session.role === 'admin' || session.email.toLowerCase() === demoEmail))
}

export async function requireUser(request: NextRequest): Promise<AccessResult> {
  const session = await getCurrentSession(request)
  if (!session || isDemoAdmin(session)) {
    return {
      response: NextResponse.json({ error: 'Please sign in to continue' }, { status: 401 }),
    }
  }

  return { session }
}

export async function requireVerifiedUser(request: NextRequest): Promise<AccessResult> {
  const result = await requireUser(request)
  if (result.response) return result

  if (result.session.verified === false) {
    return {
      response: NextResponse.json({ error: 'Please verify your email before continuing' }, { status: 403 }),
    }
  }

  return result
}

export async function requireAdmin(request: NextRequest, validateSession = false): Promise<AccessResult> {
  const session = validateSession ? await getValidatedSession(request) : await getCurrentSession(request)
  if (!isAdminSession(session)) {
    return {
      response: NextResponse.json({ error: 'Admin access required' }, { status: 401 }),
    }
  }

  return { session: session as SessionPayload }
}
