import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth-server'
import { queryOptional } from '@/lib/db'
import { getMaterialById } from '@/lib/materials'

export const runtime = 'nodejs'

type RouteContext = {
  params: Promise<{ id: string }>
}

function safeFilename(value: string, fallback: string) {
  return (value || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 90) || fallback
}

function fileExtensionFromUrl(value: string) {
  try {
    const pathname = new URL(value, 'https://local.invalid').pathname
    const match = pathname.match(/\.([a-z0-9]{2,8})$/i)
    return match ? `.${match[1].toLowerCase()}` : ''
  } catch {
    return ''
  }
}

function absoluteFileUrl(fileUrl: string, request: NextRequest) {
  return new URL(fileUrl, request.nextUrl.origin).toString()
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

  const sourceUrl = absoluteFileUrl(material.file_url, request)

  try {
    const upstream = await fetch(sourceUrl, {
      headers: { 'User-Agent': 'IGNOUStudyGuide/1.0' },
      redirect: 'follow',
    })

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: upstream.status === 404 ? 'File not found. Please contact support.' : 'File could not be downloaded right now.' },
        { status: upstream.status === 404 ? 404 : 502 },
      )
    }

    const contentType = upstream.headers.get('content-type') || 'application/octet-stream'
    const extension = fileExtensionFromUrl(sourceUrl) || (contentType.includes('pdf') ? '.pdf' : contentType.includes('text') ? '.txt' : '')
    const filename = `${safeFilename(material.title, 'ignou-material')}${extension}`

    return new NextResponse(upstream.body, {
      headers: {
        'content-type': contentType,
        'content-disposition': `attachment; filename="${filename}"`,
        'cache-control': 'private, no-store',
      },
    })
  } catch (error) {
    console.error('Material download failed:', error)
    return NextResponse.json({ error: 'File could not be downloaded right now.' }, { status: 502 })
  }
}
