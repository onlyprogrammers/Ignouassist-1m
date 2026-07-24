import { isLikelyPdfUrl } from '@/lib/pdf-fetch'

type MaterialLike = {
  id: string
  thumbnail_url?: string | null
  preview_url?: string | null
  file_url?: string | null
}

/** Stored thumbnail URL, or on-demand API fallback for PDF materials. */
export function materialThumbnailSrc(material: MaterialLike): string {
  const stored = material.thumbnail_url || material.preview_url
  if (stored) return stored

  if (material.file_url && isLikelyPdfUrl(material.file_url)) {
    return `/api/materials/${material.id}/thumbnail`
  }

  return ''
}

export function materialPdfPreviewSrc(fileUrl: string): string {
  if (/\.pdf($|\?)/i.test(fileUrl) || fileUrl.includes('/viewFile/')) {
    return `/api/pdf-proxy?url=${encodeURIComponent(fileUrl)}`
  }
  return `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`
}
