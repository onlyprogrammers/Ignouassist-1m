import { isLikelyPdfUrl } from '@/lib/pdf-fetch'

type MaterialLike = {
  id: string
  thumbnail_url?: string | null
  preview_url?: string | null
  file_url?: string | null
}

/** Stored thumbnail URL, or on-demand API fallback for PDF materials. */
export function materialThumbnailSrc(material: MaterialLike): string {
  if (material.thumbnail_url) return material.thumbnail_url

  if (material.preview_url && isLikelyImageUrl(material.preview_url)) {
    return material.preview_url
  }

  if (
    (material.file_url && isLikelyPdfUrl(material.file_url)) ||
    (material.preview_url && isLikelyPdfUrl(material.preview_url))
  ) {
    return `/api/materials/${material.id}/thumbnail`
  }

  return ''
}

export function isLikelyImageUrl(url: string) {
  return /\.(?:avif|gif|jpe?g|png|svg|webp)($|[?#])/i.test(url)
}

export function materialPdfPreviewSrc(fileUrl: string): string {
  if (/\.pdf($|\?)/i.test(fileUrl) || fileUrl.includes('/viewFile/')) {
    return `/api/pdf-proxy?url=${encodeURIComponent(fileUrl)}`
  }
  return `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`
}
