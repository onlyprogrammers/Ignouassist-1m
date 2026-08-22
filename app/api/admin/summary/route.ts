import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/access-control'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const access = await requireAdmin(request)
  if (access.response) return access.response

  const result = await queryOptional<{
    users_count: string
    materials_count: string
    pending_materials_count: string
    payments_count: string
    cache_count: string
    open_tickets_count: string
  }>(
    `select
      (select count(*) from users)::text as users_count,
      (select count(*) from marketplace_materials)::text as materials_count,
      (select count(*) from marketplace_materials where status = 'pending')::text as pending_materials_count,
      (select count(*) from payments)::text as payments_count,
      (select count(*) from scrape_cache)::text as cache_count,
      (select count(*) from contact_messages where status in ('open', 'in_progress'))::text as open_tickets_count`
  )

  return NextResponse.json({
    summary: result?.rows[0] || {
      users_count: '0',
      materials_count: '0',
      pending_materials_count: '0',
      payments_count: '0',
      cache_count: '0',
      open_tickets_count: '0',
    },
  })
}
