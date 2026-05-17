import { NextResponse } from 'next/server'
import { isGoogleOAuthConfigured } from '@/lib/google-auth'

export const runtime = 'nodejs'

export async function GET() {
  return NextResponse.json({ configured: isGoogleOAuthConfigured() })
}
