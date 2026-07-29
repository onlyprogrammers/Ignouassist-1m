import { NextRequest, NextResponse } from 'next/server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'
export const maxDuration = 60 // Allow up to 60 seconds for this endpoint

/**
 * GET /api/materials/ai-imported
 *
 * Returns recently approved materials that were imported via the admin AI import
 * workflow (tagged with "ai-import" or seller_name = "Admin AI Import").
 *
 * Query params:
 *   limit   – number of results (default 12, max 50)
 *   type    – material_type filter (optional)
 *   programme – programme filter (optional)
 */
export async function GET(request: NextRequest) {
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get('limit') || '12'), 1), 50)
  const type = request.nextUrl.searchParams.get('type') || undefined
  const programme = request.nextUrl.searchParams.get('programme') || undefined

  const params: (string | number)[] = ['approved']
  let where = `where status = $1
    and (
      seller_name = 'Admin AI Import'
      or tags @> '["ai-import"]'::jsonb
      or tags @> '["scraped"]'::jsonb
    )`

  if (type) {
    params.push(type)
    where += ` and material_type = $${params.length}`
  }

  if (programme) {
    params.push(programme.toUpperCase())
    where += ` and upper(programme) = $${params.length}`
  }

  params.push(limit)

  const result = await queryOptional<{
    id: string
    title: string
    material_type: string
    programme: string | null
    course_code: string | null
    subject: string | null
    semester: string | null
    access_type: string
    price_paise: number
    file_url: string
    thumbnail_url: string | null
    preview_url: string | null
    created_at: string
    download_count: number
    view_count: number
  }>(
    `select id, title, material_type, programme, course_code, subject, semester,
            access_type, price_paise, file_url,
            coalesce(thumbnail_url, preview_url) as thumbnail_url,
            preview_url, created_at, download_count, view_count
     from marketplace_materials
     ${where}
     order by created_at desc
     limit $${params.length}`,
    params
  )

  return NextResponse.json({ materials: result?.rows ?? [] })
}
