import type { MetadataRoute } from 'next'
import { blogPosts } from '@/lib/blog-data'
import { getDistinctProgrammes, getMaterialListings } from '@/lib/materials'
import { getMaterialPath, siteUrl } from '@/lib/seo'

type ProgrammeRow = {
  programme: string
  count: string
}

type SitemapMaterial = {
  id: string
  title: string
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  created_at: string
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteUrl
  const routes = [
    '',
    '/assignments',
    '/notes',
    '/previouspapers',
    '/materials',
    '/gradecard',
    '/courses',
    '/career-guidance',
    '/about',
    '/contact',
    '/faq',
    '/blog',
    '/resources',
  ]

  const staticPages: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/blog' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : route === '/blog' ? 0.9 : 0.8,
  }))

  const blogPages: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  let programmePages: MetadataRoute.Sitemap = []
  let materialPages: MetadataRoute.Sitemap = []

  try {
    const [assignmentProgrammes, noteProgrammes, materials] = await Promise.all([
      getDistinctProgrammes('assignment'),
      getDistinctProgrammes('notes'),
      getMaterialListings(undefined, 'approved', undefined, undefined, undefined, 'created_at', 200, true),
    ])

    programmePages = [
      ...assignmentProgrammes.flatMap((row: ProgrammeRow) => [
        `/assignments/${row.programme.toLowerCase()}`,
        `/assignments/category/${row.programme.toLowerCase()}`,
      ]),
      ...noteProgrammes.flatMap((row: ProgrammeRow) => [
        `/notes/${row.programme.toLowerCase()}`,
        `/notes/category/${row.programme.toLowerCase()}`,
      ]),
    ].map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    }))

    materialPages = materials.map((material: SitemapMaterial) => ({
      url: `${baseUrl}${getMaterialPath(material)}`,
      lastModified: material.created_at ? new Date(material.created_at) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.65,
    }))
  } catch {
  }

  return [...staticPages, ...blogPages, ...programmePages, ...materialPages]
}
