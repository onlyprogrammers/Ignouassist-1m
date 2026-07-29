import { NextRequest, NextResponse } from 'next/server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'
export const maxDuration = 60 // Allow up to 60 seconds for this endpoint

function getClientIp(request: NextRequest) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    null
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const path = String(body.path || '').trim()
    const pageGroup = String(body.pageGroup || '').trim() || null
    const referrer = body.referrer ? String(body.referrer).slice(0, 500) : null

    if (!path || !path.startsWith('/') || path.startsWith('/api')) {
      return NextResponse.json({ success: false }, { status: 400 })
    }

    await queryOptional(
      `insert into page_visits (path, page_group, referrer, user_agent, ip_address)
       values ($1, $2, $3, $4, $5)`,
      [path.slice(0, 300), pageGroup?.slice(0, 80) || null, referrer, request.headers.get('user-agent'), getClientIp(request)]
    )

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: true })
  }
}
