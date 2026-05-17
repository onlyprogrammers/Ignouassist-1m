import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession, sessionPayloadToPublicUser } from '@/lib/auth-server'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session) {
    return NextResponse.json({ user: null })
  }

  return NextResponse.json(
    { user: sessionPayloadToPublicUser(session) },
    {
      headers: {
        'Cache-Control': 'private, no-cache, no-store',
      },
    },
  )
}
