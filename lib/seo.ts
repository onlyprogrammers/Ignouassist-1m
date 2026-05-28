const DEFAULT_SITE_URL = 'https://ignoustudyguide.com'

type MaterialLike = {
  id: string
  title: string
  description?: string | null
  material_type?: string | null
  programme?: string | null
  course_code?: string | null
  subject?: string | null
  semester?: string | null
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

export function absoluteUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${siteUrl}${cleanPath}`
}

export function slugify(input: string) {
  const slug = input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 90)

  return slug || 'ignou-material'
}

export function getMaterialSlug(material: MaterialLike) {
  return slugify([
    material.programme,
    material.course_code,
    material.semester,
    material.title,
  ].filter(Boolean).join(' '))
}

export function getMaterialPath(material: MaterialLike) {
  return `/materials/${getMaterialSlug(material)}?uid=${encodeURIComponent(material.id)}`
}

export function getMaterialCanonicalPath(material: MaterialLike) {
  return getMaterialPath(material)
}

export function getMaterialDescription(material: MaterialLike) {
  const details = [
    material.course_code,
    material.programme,
    material.semester,
    material.material_type,
  ].filter(Boolean).join(' ')

  const fallback = `Download ${details ? `${details} ` : ''}IGNOU study material, notes, solved assignments and previous papers from IGNOU Study Guide.`
  return (material.description || fallback).replace(/\s+/g, ' ').trim().slice(0, 160)
}

