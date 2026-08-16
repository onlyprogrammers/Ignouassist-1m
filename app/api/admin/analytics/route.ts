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

  const url = new URL(request.url)
  const groupBy = url.searchParams.get('group_by')

  // Return aggregated counts by date when requested: ?group_by=date&start=YYYY-MM-DD&end=YYYY-MM-DD
  if (groupBy === 'date') {
    const startParam = url.searchParams.get('start')
    const endParam = url.searchParams.get('end')

    const today = new Date()
    const defaultEnd = today.toISOString().slice(0, 10)
    const d = new Date()
    d.setDate(d.getDate() - 30)
    const defaultStart = d.toISOString().slice(0, 10)

    const start = startParam || defaultStart
    const end = endParam || defaultEnd

    // Convert to timestamptz bounds: start at 00:00:00, end exclusive at next day 00:00:00
    const startTs = `${start}T00:00:00Z`
    const endDate = new Date(end)
    endDate.setDate(endDate.getDate() + 1)
    const endTs = endDate.toISOString()

    const agg = await queryOptional<{
      date: string
      count: number
    }>(
      `select to_char(created_at::date, 'YYYY-MM-DD') as date, count(*)::int as count
       from page_visits
       where created_at >= $1 and created_at < $2
       group by date
       order by date asc`,
      [startTs, endTs]
    )

    return NextResponse.json({ byDate: agg?.rows || [] })
  }

  const result = await queryOptional<{
    id: string
    path: string
    page_group: string | null
    user_agent: string | null
    ip_address: string | null
    created_at: string
  }>(
    `select id, path, page_group, user_agent, ip_address, created_at
     from page_visits
     order by created_at desc
     limit 10000`
  )

  return NextResponse.json({ visits: result?.rows || [] })
}
