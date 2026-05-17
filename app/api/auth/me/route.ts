import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth-server'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const session = await getCurrentSession(request)
  return NextResponse.json({ user: session })
}
