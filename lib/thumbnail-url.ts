import { isLikelyImageUrl, isLikelyPdfUrl } from '@/lib/material-url'

type MaterialLike = {
  id: string
  thumbnail_url?: string | null
  preview_url?: string | null
  file_url?: string | null
}

/** Stored thumbnail URL, or on-demand API fallback for PDF materials. */
export function materialThumbnailSrc(material: MaterialLike): string {
  for (const stored of [material.thumbnail_url, material.preview_url]) {
    if (!stored) continue
    if (isLikelyImageUrl(stored) || isMaterialThumbnailApiUrl(stored, material.id)) {
      return stored
    }
  }

  if (
    (material.thumbnail_url && isLikelyPdfUrl(material.thumbnail_url)) ||
    (material.file_url && isLikelyPdfUrl(material.file_url)) ||
    (material.preview_url && isLikelyPdfUrl(material.preview_url))
  ) {
    return `/api/materials/${material.id}/thumbnail`
  }

  return ''
}

export { isLikelyImageUrl }

function isMaterialThumbnailApiUrl(url: string, materialId: string) {
  return url.includes(`/api/materials/${materialId}/thumbnail`)
}

export function materialPdfPreviewSrc(fileUrl: string): string {
  if (/\.pdf($|\?)/i.test(fileUrl) || fileUrl.includes('/viewFile/')) {
    return `/api/pdf-proxy?url=${encodeURIComponent(fileUrl)}`
  }
  return `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`
}
