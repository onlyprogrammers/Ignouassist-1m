import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'
import { getMaterialById } from '@/lib/materials'

export const runtime = 'nodejs'

type RouteContext = {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params
  const material = await getMaterialById(id)

  if (!material) {
    return NextResponse.json({ error: 'Material not found' }, { status: 404 })
  }

  const isFree = material.price_paise <= 0 || material.access_type === 'free'
  const session = await getCurrentSession(request)

  if (!isFree) {
    if (!session || session.userId === 'demo-admin') {
      return NextResponse.json({ error: 'Please sign in to access this material' }, { status: 401 })
    }

    const entitlement = await queryOptional<{ id: string }>(
      `select id
       from material_entitlements
       where user_id = $1
         and material_id = $2
         and (expires_at is null or expires_at > now())
       limit 1`,
      [session.userId, material.id]
    )

    const subscription = await queryOptional<{ id: string }>(
      `select id
       from user_subscriptions
       where user_id = $1
         and status = 'active'
         and (ends_at is null or ends_at > now())
       limit 1`,
      [session.userId]
    )

    if (!entitlement?.rows[0] && !subscription?.rows[0]) {
      return NextResponse.json({ error: 'Purchase or active subscription required' }, { status: 403 })
    }
  }

  if (session?.userId && session.userId !== 'demo-admin') {
    await queryOptional(
      `insert into download_history (user_id, material_id, file_url)
       values ($1, $2, $3)`,
      [session.userId, material.id, material.file_url]
    )
  }

  await queryOptional(
    `update marketplace_materials
     set download_count = download_count + 1
     where id = $1`,
    [material.id]
  )

  return NextResponse.redirect(material.file_url)
}
