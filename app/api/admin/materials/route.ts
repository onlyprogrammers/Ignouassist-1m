import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'
import { hydrateMissingThumbnails } from '@/lib/materials'
import { thumbnailProxyUrl } from '@/lib/s3-storage'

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

  const result = await queryOptional<{
    id: string
    title: string
    description: string | null
    material_type: string
    programme: string | null
    course_code: string | null
    semester: string | null
    price_paise: number
    seller_name: string | null
    seller_email: string | null
    status: string
    created_at: string
    file_url: string
    preview_url: string | null
    thumbnail_url: string | null
    subject: string | null
    assignment_code: string | null
    session: string | null
    exam_year: string | null
    exam_type: string | null
    access_type: string
  }>(
    `select id, title, description, material_type, programme, course_code, subject, semester,
            assignment_code, session, exam_year, exam_type, access_type, price_paise,
            seller_name, seller_email, status, created_at, file_url, preview_url,
            coalesce(thumbnail_url, preview_url) as thumbnail_url
     from marketplace_materials order by created_at desc limit 200`
  )

  const hydrated = await hydrateMissingThumbnails(result?.rows || [])

  return NextResponse.json({
    materials: hydrated.map((material: { thumbnail_url: string | null; preview_url: string | null }) => ({
      ...material,
      thumbnail_url: thumbnailProxyUrl(material.thumbnail_url || material.preview_url),
    })),
  })
}

export async function PATCH(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  const body = await request.json()
  const { id, status } = body

  if (!id || !['approved', 'rejected', 'pending'].includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  await queryOptional(
    `update marketplace_materials set status = $1, updated_at = now() where id = $2`,
    [status, id]
  )

  return NextResponse.json({ success: true })
}

export async function DELETE(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  await queryOptional(`delete from marketplace_materials where id = $1`, [id])

  return NextResponse.json({ success: true })
}
