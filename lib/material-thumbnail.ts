import { queryOptional } from '@/lib/db'
import { fetchPdfBuffer } from '@/lib/pdf-fetch'
import { renderPdfFirstPageJpeg } from '@/lib/pdf-thumbnail'
import { uploadJpegThumbnail } from '@/lib/s3-storage'

export async function generateThumbnailJpeg(fileUrl: string): Promise<Buffer> {
  const fetched = await fetchPdfBuffer(fileUrl)
  if (!fetched.ok) {
    throw new Error(fetched.error)
  }
  return renderPdfFirstPageJpeg(fetched.buffer)
}

export async function persistMaterialThumbnail(
  materialId: string,
  fileUrl: string,
): Promise<{ thumbnailUrl: string | null; error?: string }> {
  try {
    const jpeg = await generateThumbnailJpeg(fileUrl)
    const thumbnailUrl = await uploadJpegThumbnail(jpeg)

    if (!thumbnailUrl) {
      return { thumbnailUrl: null, error: 'Thumbnail storage not configured or upload returned null' }
    }

    await queryOptional(
      `update marketplace_materials
       set thumbnail_url = $1,
           preview_url = coalesce(nullif(preview_url, ''), $1),
           updated_at = now()
       where id = $2`,
      [thumbnailUrl, materialId],
    )

    return { thumbnailUrl }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Thumbnail generation failed'
    return { thumbnailUrl: null, error: message }
  }
}
