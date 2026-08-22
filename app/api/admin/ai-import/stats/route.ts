import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/access-control'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const access = await requireAdmin(request)
  if (access.response) return access.response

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
