import { DbMaterial, QueryValue, queryOptional } from '@/lib/db'

export type MaterialInput = {
  title: string
  description?: string
  materialType: string
  programme?: string
  courseCode?: string
  subject?: string
  semester?: string
  assignmentCode?: string
  session?: string
  examYear?: string
  examType?: string
  accessType?: string
  pricePaise?: number
  currency?: string
  fileUrl: string
  previewUrl?: string
  thumbnailUrl?: string
  tags?: string[]
  sellerName?: string
  sellerEmail?: string
  userId?: string
}

export async function getMaterialListings(
  materialType?: string,
  status = 'approved',
  programme?: string,
  userId?: string,
  courseCode?: string,
  sortBy: 'created_at' | 'popular' = 'created_at',
  limit = 60,
  summary = false,
) {
  // Skip database queries during build time to prevent timeouts
  if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NEXT_PHASE === 'phase-export') {
    return []
  }

  const params: QueryValue[] = []
  let where = status === 'all' ? 'where 1=1' : `where status = $${params.push(status)}`

  if (materialType) {
    params.push(materialType)
    where += ` and material_type = $${params.length}`
  }

  if (programme) {
    params.push(programme.toUpperCase())
    where += ` and upper(programme) = $${params.length}`
  }

  if (userId && userId !== 'demo-admin') {
    params.push(userId)
    where += ` and user_id = $${params.length}`
  }

  if (courseCode) {
    params.push(courseCode.toUpperCase())
    where += ` and upper(course_code) = $${params.length}`
  }

  const safeLimit = Math.min(Math.max(limit, 1), 200)
  const selectColumns = summary
    ? `id, title, material_type, programme, course_code, semester, access_type, price_paise, currency,
       file_url, preview_url, coalesce(thumbnail_url, preview_url) as thumbnail_url,
       seller_name, status, created_at, view_count, download_count, likes_count, rating, review_count`
    : `id, title, description, material_type, programme, course_code, subject, semester,
       assignment_code, session, exam_year, exam_type, access_type, price_paise, currency,
       file_url, preview_url, coalesce(thumbnail_url, preview_url) as thumbnail_url,
       seller_name, status, created_at, view_count, download_count, likes_count, rating, review_count`

  const orderBy = sortBy === 'popular'
    ? 'order by download_count desc, view_count desc, rating desc, likes_count desc, created_at desc'
    : 'order by created_at desc'

  const result = await queryOptional<DbMaterial>(
    `select ${selectColumns}
     from marketplace_materials
     ${where}
     ${orderBy}
     limit ${safeLimit}`,
    params
  )

  return result?.rows ?? []
}

export async function getMaterialById(id: string, status = 'approved') {
  const params: QueryValue[] = [id]
  const statusFilter = status === 'all' ? '' : ` and status = $${params.push(status)}`

  const result = await queryOptional<DbMaterial>(
    `select id, title, description, material_type, programme, course_code, subject, semester,
            assignment_code, session, exam_year, exam_type, access_type, price_paise,
            currency, file_url, preview_url, coalesce(thumbnail_url, preview_url) as thumbnail_url,
            tags, seller_name, status, view_count, download_count, likes_count, rating, review_count, created_at
     from marketplace_materials
     where id = $1${statusFilter}
     limit 1`,
    params
  )

  return result?.rows[0] ?? null
}

export async function getMaterialsByIds(ids: string[], status = 'approved') {
  const cleanIds = Array.from(new Set(ids.map(id => id.trim()).filter(Boolean)))
  if (cleanIds.length === 0) return []

  const params: QueryValue[] = [cleanIds]
  const statusFilter = status === 'all' ? '' : ` and status = $${params.push(status)}`

  const result = await queryOptional<DbMaterial>(
    `select id, title, description, material_type, programme, course_code, subject, semester,
            assignment_code, session, exam_year, exam_type, access_type, price_paise,
            currency, file_url, preview_url, coalesce(thumbnail_url, preview_url) as thumbnail_url,
            seller_name, status, view_count, download_count, likes_count, rating, review_count, created_at
     from marketplace_materials
     where id = any($1::uuid[])${statusFilter}
     order by created_at desc`,
    params
  )

  return result?.rows ?? []
}

export async function getMaterialCountsByProgramme(programme: string, materialType?: string) {
  // Skip database queries during build time to prevent timeouts
  if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NEXT_PHASE === 'phase-export') {
    return []
  }

  const params: QueryValue[] = ['approved', programme.toUpperCase()]
  let typeFilter = ''

  if (materialType) {
    params.push(materialType)
    typeFilter = ` and material_type = $${params.length}`
  }

  const result = await queryOptional<{ course_code: string; semester: string | null; count: string }>(
    `select course_code, semester, count(*)::text as count
     from marketplace_materials
     where status = $1 and upper(programme) = $2${typeFilter}
       and course_code is not null
     group by course_code, semester
     order by count desc`,
    params
  )

  return result?.rows ?? []
}

export async function getDistinctProgrammes(materialType?: string) {
  // Skip database queries during build time to prevent timeouts
  // NEXT_PHASE is set by Next.js during build/export phases
  if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NEXT_PHASE === 'phase-export') {
    return []
  }

  const params: QueryValue[] = ['approved']
  let typeFilter = ''
  if (materialType) {
    params.push(materialType)
    typeFilter = ` and material_type = $${params.length}`
  }
  const result = await queryOptional<{ programme: string; count: string }>(
    `select upper(programme) as programme, count(*)::text as count
     from marketplace_materials
     where status = $1${typeFilter} and programme is not null and programme <> ''
     group by upper(programme)
     order by count(*) desc
     limit 20`,
    params
  )
  return result?.rows ?? []
}

export type MaterialSearchOptions = {
  materialType?: string
  status?: string
  programme?: string
  limit?: number
  timeoutMs?: number
}

function tokenizeSearchQuery(query: string) {
  return query
    .trim()
    .toLowerCase()
    .split(/[\s,./_-]+/)
    .map(token => token.replace(/[^a-z0-9]/g, ''))
    .filter(token => token.length >= 2)
    .slice(0, 8)
}

export async function searchMaterialListings(query: string, options: MaterialSearchOptions = {}) {
  const params: QueryValue[] = []
  const status = options.status ?? 'approved'
  const limit = Math.min(Math.max(options.limit ?? 80, 1), 100)
  let where = status === 'all' ? 'where 1=1' : `where status = $${params.push(status)}`

  if (options.materialType && options.materialType !== 'all') {
    params.push(options.materialType)
    where += ` and material_type = $${params.length}`
  }

  if (options.programme) {
    params.push(options.programme.toUpperCase())
    where += ` and upper(programme) = $${params.length}`
  }

  const tokens = tokenizeSearchQuery(query)
  const exact = query.trim().toUpperCase()

  if (tokens.length > 0) {
    const searchable = `lower(concat_ws(' ', title, description, material_type, programme, course_code, subject, semester, assignment_code, session, exam_year, exam_type, seller_name))`
    const compactSearchable = `lower(regexp_replace(concat_ws(' ', title, description, material_type, programme, course_code, subject, semester, assignment_code, session, exam_year, exam_type, seller_name), '[^a-zA-Z0-9]+', '', 'g'))`
    const tokenFilters = tokens.map((token) => {
      params.push(`%${token}%`)
      return `(${searchable} like $${params.length} or ${compactSearchable} like $${params.length})`
    })
    where += ` and (${tokenFilters.join(' and ')})`
  }

  params.push(exact)
  const exactParam = params.length
  params.push(exact.replace(/[^A-Z0-9]/g, ''))
  const compactExactParam = params.length
  params.push(`%${query.trim()}%`)
  const phraseParam = params.length
  params.push(limit)
  const limitParam = params.length

  const searchQuery = queryOptional<DbMaterial>(
    `select id, title, description, material_type, programme, course_code, subject, semester,
            assignment_code, session, exam_year, exam_type, access_type, price_paise,
            currency, file_url, preview_url, coalesce(thumbnail_url, preview_url) as thumbnail_url,
            seller_name, status, created_at,
            (
              case when upper(coalesce(course_code, '')) = $${exactParam} then 120 else 0 end +
              case when upper(regexp_replace(coalesce(course_code, ''), '[^a-zA-Z0-9]+', '', 'g')) = $${compactExactParam} then 110 else 0 end +
              case when upper(coalesce(programme, '')) = $${exactParam} then 90 else 0 end +
              case when title ilike $${phraseParam} then 60 else 0 end +
              case when coalesce(description, '') ilike $${phraseParam} then 25 else 0 end +
              case when coalesce(semester, '') ilike $${phraseParam} then 15 else 0 end
            ) as search_score
     from marketplace_materials
     ${where}
     order by search_score desc, created_at desc
     limit $${limitParam}`,
    params
  )

  const result = await Promise.race([
    searchQuery,
    new Promise<null>(resolve => setTimeout(() => resolve(null), options.timeoutMs ?? 3500)),
  ])

  return result?.rows ?? []
}

export async function getDistinctDbSemesters(programme: string, materialType?: string) {
  // Skip database queries during build time to prevent timeouts
  if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NEXT_PHASE === 'phase-export') {
    return []
  }

  const params: QueryValue[] = ['approved', programme.toUpperCase()]
  let typeFilter = ''
  if (materialType) {
    params.push(materialType)
    typeFilter = ` and material_type = $${params.length}`
  }
  const result = await queryOptional<{ semester: string | null; count: string }>(
    `select semester, count(*)::text as count
     from marketplace_materials
     where status = $1 and upper(programme) = $2${typeFilter}
     group by semester`,
    params
  )
  return result?.rows ?? []
}

export async function getNullSemesterCourses(programme: string, materialType?: string) {
  // Skip database queries during build time to prevent timeouts
  if (process.env.NEXT_PHASE === 'phase-production-build' || process.env.NEXT_PHASE === 'phase-export') {
    return []
  }

  const params: QueryValue[] = ['approved', programme.toUpperCase()]
  let typeFilter = ''
  if (materialType) {
    params.push(materialType)
    typeFilter = ` and material_type = $${params.length}`
  }
  const result = await queryOptional<{ course_code: string; count: string }>(
    `select course_code, count(*)::text as count
     from marketplace_materials
     where status = $1 and upper(programme) = $2${typeFilter}
       and (semester is null or trim(semester) = '')
       and course_code is not null
     group by course_code
     order by count desc`,
    params
  )
  return result?.rows ?? []
}

export async function createMaterialListing(input: MaterialInput) {
  // 'demo-admin' is not a real UUID — treat it as anonymous
  const userId = input.userId && input.userId !== 'demo-admin' ? input.userId : null

  const result = await queryOptional<{ id: string }>(
    `insert into marketplace_materials
      (user_id, title, description, material_type, programme, course_code, subject, semester,
       assignment_code, session, exam_year, exam_type, access_type, price_paise, currency,
       file_url, preview_url, thumbnail_url, tags, seller_name, seller_email, status)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19::jsonb, $20, $21, 'pending')
     on conflict (material_type, file_url) do nothing
     returning id`,
    [
      userId,
      input.title,
      input.description || null,
      input.materialType,
      input.programme || null,
      input.courseCode || null,
      input.subject || null,
      input.semester || null,
      input.assignmentCode || null,
      input.session || null,
      input.examYear || null,
      input.examType || null,
      input.accessType || ((input.pricePaise || 0) > 0 ? 'paid' : 'free'),
      input.pricePaise || 0,
      input.currency || 'INR',
      input.fileUrl,
      input.previewUrl || null,
      input.thumbnailUrl || input.previewUrl || null,
      JSON.stringify(input.tags || []),
      input.sellerName || null,
      input.sellerEmail || null,
    ]
  )

  if (result && result.rows.length === 0) {
    return 'duplicate'
  }

  return result?.rows[0] ?? null
}
