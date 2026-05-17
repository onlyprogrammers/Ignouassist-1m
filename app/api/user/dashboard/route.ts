import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session || session.userId === 'demo-admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [profile, purchases, subscriptions, downloads, activity] = await Promise.all([
    queryOptional(
      `select id, first_name, last_name, email, phone, enrollment_number, programme, role,
              account_status, email_verified_at, created_at, last_login_at
       from users
       where id = $1
       limit 1`,
      [session.userId]
    ),
    queryOptional(
      `select p.id, p.amount_paise, p.created_at, p.status, m.title, m.file_url
       from payments p
       left join marketplace_materials m on m.id = p.material_id
       where p.user_id = $1 and p.status = 'paid'
       order by p.created_at desc
       limit 20`,
      [session.userId]
    ),
    queryOptional(
      `select id, plan_name, status, starts_at, ends_at
       from user_subscriptions
       where user_id = $1
       order by created_at desc
       limit 20`,
      [session.userId]
    ),
    queryOptional(
      `select d.id, d.file_url, d.downloaded_at, m.title
       from download_history d
       left join marketplace_materials m on m.id = d.material_id
       where d.user_id = $1
       order by d.downloaded_at desc
       limit 20`,
      [session.userId]
    ),
    queryOptional(
      `select id, event_type, ip_address, user_agent, created_at
       from account_activity
       where user_id = $1
       order by created_at desc
       limit 20`,
      [session.userId]
    ),
  ])

  return NextResponse.json({
    profile: profile?.rows[0] || null,
    purchases: purchases?.rows || [],
    subscriptions: subscriptions?.rows || [],
    downloads: downloads?.rows || [],
    activity: activity?.rows || [],
  })
}
