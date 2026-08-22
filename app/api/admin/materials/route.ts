import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/access-control'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const access = await requireAdmin(request)
  if (access.response) return access.response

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
            thumbnail_url
     from marketplace_materials order by created_at desc limit 200`
  )

  return NextResponse.json({ materials: result?.rows || [] })
}

export async function PATCH(request: NextRequest) {
  const access = await requireAdmin(request, true)
  if (access.response) return access.response

  const body = await request.json()
  const { id, status, reviewNote } = body

  if (!id || !['approved', 'rejected', 'pending'].includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const reviewedBy = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(access.session.userId)
    ? access.session.userId
    : null

  await queryOptional(
    `update marketplace_materials
     set status = $1,
         review_note = $2,
         reviewed_at = now(),
         reviewed_by = $3,
         updated_at = now()
     where id = $4`,
    [status, typeof reviewNote === 'string' ? reviewNote.trim() || null : null, reviewedBy, id]
  )

  return NextResponse.json({ success: true })
}

export async function DELETE(request: NextRequest) {
  const access = await requireAdmin(request, true)
  if (access.response) return access.response

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  await queryOptional(`delete from marketplace_materials where id = $1`, [id])

  return NextResponse.json({ success: true })
}
