import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

function isAdmin(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return session?.role === 'admin' || session?.email === demoEmail
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  const total = await queryOptional<{ count: string }>(
    `select count(*)::text as count from marketplace_materials where status = 'approved'`,
    []
  )

  const aiImported = await queryOptional<{ count: string }>(
    `select count(*)::text as count
     from marketplace_materials
     where status = 'approved'
       and (seller_name = 'Admin AI Import' or seller_name = 'Admin Scraper'
         or tags @> '["ai-import"]'::jsonb or tags @> '["scraped"]'::jsonb)`,
    []
  )

  const today = await queryOptional<{ count: string }>(
    `select count(*)::text as count
     from marketplace_materials
     where status = 'approved'
       and created_at >= now() - interval '24 hours'
       and (seller_name = 'Admin AI Import' or seller_name = 'Admin Scraper'
         or tags @> '["ai-import"]'::jsonb or tags @> '["scraped"]'::jsonb)`,
    []
  )

  return NextResponse.json({
    total: Number(total?.rows[0]?.count ?? 0),
    aiImported: Number(aiImported?.rows[0]?.count ?? 0),
    today: Number(today?.rows[0]?.count ?? 0),
  })
}
