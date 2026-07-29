import { NextRequest, NextResponse } from 'next/server'
import { queryOptional } from '@/lib/db'
import { generateThumbnailJpeg } from '@/lib/material-thumbnail'
import { uploadJpegThumbnail } from '@/lib/s3-storage'
import { isLikelyImageUrl } from '@/lib/thumbnail-url'

export const runtime = 'nodejs'
export const maxDuration = 30

type RouteParams = { params: Promise<{ id: string }> }

function redirectTo(url: string, request: NextRequest) {
  return NextResponse.redirect(new URL(url, request.url), 302)
}

function isSelfThumbnailRoute(url: string, request: NextRequest, materialId: string) {
  try {
    return new URL(url, request.url).pathname === `/api/materials/${materialId}/thumbnail`
  } catch {
    return false
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params

  const result = await queryOptional<{
    id: string
    file_url: string
    thumbnail_url: string | null
    preview_url: string | null
  }>(
    `select id, file_url, thumbnail_url, preview_url
     from marketplace_materials
     where id = $1
     limit 1`,
    [id],
  )

  const material = result?.rows[0]
  if (!material?.file_url) {
    return NextResponse.json({ error: 'Material not found' }, { status: 404 })
  }

  const stored = material.thumbnail_url || (
    material.preview_url && isLikelyImageUrl(material.preview_url) ? material.preview_url : null
  )
  if (stored && !isSelfThumbnailRoute(stored, request, id)) {
    return redirectTo(stored, request)
  }

  try {
    const jpeg = await generateThumbnailJpeg(material.file_url)

    // Best-effort persist to S3 + DB so future loads are fast.
    const uploadedUrl = await uploadJpegThumbnail(jpeg)
    if (uploadedUrl) {
      await queryOptional(
        `update marketplace_materials
         set thumbnail_url = $1,
             preview_url = coalesce(nullif(preview_url, ''), $1),
             updated_at = now()
         where id = $2`,
        [uploadedUrl, material.id],
      )
    }

    return new NextResponse(jpeg, {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': uploadedUrl
          ? 'public, max-age=86400, stale-while-revalidate=604800'
          : 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error(`Material thumbnail generation failed (${id}):`, error)
    return redirectTo('/placeholder.svg', request)
  }
}
