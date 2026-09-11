import { QueryValue, queryOptional } from '@/lib/db'

const COMPLETENESS_TYPES = [
  'notes',
  'assignment',
  'pyq',
  'important_questions',
  'mcq',
  'flashcard',
  'revision_sheet',
  'study_plan',
  'video',
  'audio',
] as const

const RESOURCE_TYPES = new Set([
  ...COMPLETENESS_TYPES,
  'reference',
])

export type CourseListItem = {
  id: string
  code: string
  title: string
  description: string | null
  language: string
  programmes: string[]
  unitCount: number
  resourceCount: number
  legacyMaterialCount: number
}

export type CourseResource = {
  id: string
  resourceType: string
  title: string
  description: string | null
  language: string
  difficulty: string
  contentOrigin: string
  unitId: string | null
  topicId: string | null
  fileUrl: string | null
  previewUrl: string | null
  thumbnailUrl: string | null
  content: string | null
  structured: Record<string, unknown>
  createdAt: string
}

type CourseRow = {
  id: string
  code: string
  title: string
  description: string | null
  default_language: string
  programme_codes: string[] | null
  unit_count: string
  resource_count: string
  legacy_material_count: string
}

function toCount(value: string | number | null | undefined) {
  const parsed = Number(value || 0)
  return Number.isFinite(parsed) ? parsed : 0
}

export function normalizeCourseCode(value?: string | null) {
  return String(value || '').trim().toUpperCase()
}

export function normalizeProgrammeCode(value?: string | null) {
  return String(value || '').trim().toUpperCase()
}

function mapCourseRow(row: CourseRow): CourseListItem {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description,
    language: row.default_language,
    programmes: row.programme_codes || [],
    unitCount: toCount(row.unit_count),
    resourceCount: toCount(row.resource_count),
    legacyMaterialCount: toCount(row.legacy_material_count),
  }
}

function mapLegacyMaterialType(value: string) {
  if (value === 'paper') return 'pyq'
  if (value === 'book' || value === 'pdf' || value === 'course') return 'reference'
  return value === 'notes' || value === 'assignment' ? value : 'reference'
}

export async function listCourses(options: {
  programme?: string
  query?: string
  limit?: number
} = {}) {
  const params: QueryValue[] = []
  const conditions = [`c.publication_status = 'published'`]
  const programme = normalizeProgrammeCode(options.programme)
  const searchQuery = String(options.query || '').trim()

  if (programme) {
    params.push(programme)
    conditions.push(`exists (
      select 1
      from programme_courses requested_pc
      join programmes requested_p on requested_p.id = requested_pc.programme_id
      where requested_pc.course_id = c.id and requested_p.code = $${params.length}
    )`)
  }

  if (searchQuery) {
    params.push(`%${searchQuery}%`)
    conditions.push(`(c.code ilike $${params.length} or c.title ilike $${params.length} or coalesce(c.description, '') ilike $${params.length})`)
  }

  const limit = Math.min(Math.max(Number(options.limit || 60), 1), 200)
  params.push(limit)

  const result = await queryOptional<CourseRow>(
    `select c.id,
            c.code,
            c.title,
            c.description,
            c.default_language,
            coalesce(array_remove(array_agg(distinct p.code), null), '{}'::text[]) as programme_codes,
            count(distinct u.id)::text as unit_count,
            count(distinct cr.id) filter (
              where cr.publication_status = 'published'
                and cr.verification_status = 'verified'
            )::text as resource_count,
            count(distinct m.id) filter (where m.status = 'approved')::text as legacy_material_count
     from courses c
     left join programme_courses pc on pc.course_id = c.id
     left join programmes p on p.id = pc.programme_id
     left join course_units u on u.course_id = c.id
     left join course_resources cr on cr.course_id = c.id
     left join marketplace_materials m
       on upper(coalesce(m.course_code, '')) = c.code
     where ${conditions.join(' and ')}
     group by c.id
     order by (count(distinct cr.id) + count(distinct m.id)) desc, c.code asc
     limit $${params.length}`,
    params,
  )

  return (result?.rows || []).map(mapCourseRow)
}

export async function getCourseDetails(courseCode: string, publicOnly = true) {
  const code = normalizeCourseCode(courseCode)
  if (!code) return null

  const courseResult = await queryOptional<CourseRow>(
    `select c.id,
            c.code,
            c.title,
            c.description,
            c.default_language,
            coalesce(array_remove(array_agg(distinct p.code), null), '{}'::text[]) as programme_codes,
            0::text as unit_count,
            0::text as resource_count,
            0::text as legacy_material_count
     from courses c
     left join programme_courses pc on pc.course_id = c.id
     left join programmes p on p.id = pc.programme_id
     where c.code = $1${publicOnly ? ` and c.publication_status = 'published'` : ''}
     group by c.id
     limit 1`,
    [code],
  )

  const course = courseResult?.rows[0]
  if (!course) return null

  const unitResult = await queryOptional<{
    id: string
    unit_number: number
    title: string
    description: string | null
    estimated_minutes: number | null
  }>(
    `select id, unit_number, title, description, estimated_minutes
     from course_units
     where course_id = $1${publicOnly ? ` and publication_status = 'published'` : ''}
     order by unit_number asc`,
    [course.id],
  )

  const units = unitResult?.rows || []
  const topicResult = units.length
    ? await queryOptional<{
      id: string
      unit_id: string
      topic_number: number
      title: string
      description: string | null
      learning_outcomes: unknown
    }>(
      `select id, unit_id, topic_number, title, description, learning_outcomes
       from course_topics
       where unit_id = any($1::uuid[])
       order by topic_number asc`,
      [units.map((unit) => unit.id)],
    )
    : null

  const resourceCounts = await getCourseResourceCounts(course.id, code, publicOnly)
  const completeness = toCompleteness(resourceCounts)
  const demandResult = await queryOptional<{ demand_score: string; quality_score: string; computed_at: string }>(
    `select demand_score::text, quality_score::text, computed_at
     from course_demand_scores
     where course_id = $1
     limit 1`,
    [course.id],
  )

  return {
    ...mapCourseRow({
      ...course,
      unit_count: String(units.length),
      resource_count: String(Object.values(resourceCounts).reduce((total, count) => total + count, 0)),
      legacy_material_count: '0',
    }),
    units: units.map((unit) => ({
      id: unit.id,
      number: unit.unit_number,
      title: unit.title,
      description: unit.description,
      estimatedMinutes: unit.estimated_minutes,
      topics: (topicResult?.rows || [])
        .filter((topic) => topic.unit_id === unit.id)
        .map((topic) => ({
          id: topic.id,
          number: topic.topic_number,
          title: topic.title,
          description: topic.description,
          learningOutcomes: Array.isArray(topic.learning_outcomes) ? topic.learning_outcomes : [],
        })),
    })),
    resourceCounts,
    completeness,
    demand: demandResult?.rows[0]
      ? {
        score: Number(demandResult.rows[0].demand_score),
        qualityScore: Number(demandResult.rows[0].quality_score),
        computedAt: demandResult.rows[0].computed_at,
      }
      : null,
  }
}

async function getCourseResourceCounts(courseId: string, courseCode: string, publicOnly: boolean) {
  const resourceResult = await queryOptional<{ resource_type: string; count: string }>(
    `select resource_type, count(*)::text as count
     from course_resources
     where course_id = $1
       ${publicOnly ? `and publication_status = 'published' and verification_status = 'verified'` : ''}
     group by resource_type`,
    [courseId],
  )

  const legacyResult = await queryOptional<{ material_type: string; count: string }>(
    `select material_type, count(*)::text as count
     from marketplace_materials
     where upper(coalesce(course_code, '')) = $1
       ${publicOnly ? `and status = 'approved'` : ''}
     group by material_type`,
    [courseCode],
  )

  const counts: Record<string, number> = {}
  for (const row of resourceResult?.rows || []) {
    counts[row.resource_type] = (counts[row.resource_type] || 0) + toCount(row.count)
  }
  for (const row of legacyResult?.rows || []) {
    const type = mapLegacyMaterialType(row.material_type)
    counts[type] = (counts[type] || 0) + toCount(row.count)
  }
  return counts
}

function toCompleteness(resourceCounts: Record<string, number>) {
  const sections = COMPLETENESS_TYPES.map((type) => ({
    type,
    available: (resourceCounts[type] || 0) > 0,
    count: resourceCounts[type] || 0,
  }))
  const completeSections = sections.filter((section) => section.available).length

  return {
    percent: Math.round((completeSections / sections.length) * 100),
    sections,
  }
}

export async function getCourseResources(
  courseCode: string,
  options: { resourceType?: string; unitId?: string; includeAuthenticated?: boolean } = {},
) {
  const code = normalizeCourseCode(courseCode)
  const resourceType = String(options.resourceType || '').trim().toLowerCase()
  if (!code || (resourceType && !RESOURCE_TYPES.has(resourceType))) return []

  const params: QueryValue[] = [code]
  const conditions = [
    `c.code = $1`,
    `cr.publication_status = 'published'`,
    `cr.verification_status = 'verified'`,
    `version.review_status = 'approved'`,
    options.includeAuthenticated
      ? `cr.access_level in ('public', 'authenticated')`
      : `cr.access_level = 'public'`,
  ]

  if (resourceType) {
    params.push(resourceType)
    conditions.push(`cr.resource_type = $${params.length}`)
  }
  if (options.unitId) {
    params.push(options.unitId)
    conditions.push(`cr.unit_id = $${params.length}::uuid`)
  }

  const managed = await queryOptional<{
    id: string
    resource_type: string
    title: string
    description: string | null
    language: string
    difficulty: string
    content_origin: string
    unit_id: string | null
    topic_id: string | null
    content: string | null
    file_url: string | null
    preview_url: string | null
    thumbnail_url: string | null
    structured: Record<string, unknown> | null
    created_at: string
  }>(
    `select cr.id,
            cr.resource_type,
            cr.title,
            cr.description,
            cr.language,
            cr.difficulty,
            cr.content_origin,
            cr.unit_id,
            cr.topic_id,
            version.content,
            version.file_url,
            version.preview_url,
            version.thumbnail_url,
            version.structured,
            cr.created_at
     from course_resources cr
     join courses c on c.id = cr.course_id
     join lateral (
       select *
       from course_resource_versions
       where resource_id = cr.id
       order by version_number desc
       limit 1
     ) version on true
     where ${conditions.join(' and ')}
     order by cr.created_at desc
     limit 100`,
    params,
  )

  const legacyConditions = [
    `upper(coalesce(course_code, '')) = $1`,
    `status = 'approved'`,
  ]
  const legacyParams: QueryValue[] = [code]
  if (resourceType) {
    const legacyTypes = resourceType === 'pyq'
      ? ['paper']
      : resourceType === 'reference'
        ? ['pdf', 'book', 'course', 'other']
        : [resourceType]
    legacyParams.push(legacyTypes)
    legacyConditions.push(`material_type = any($${legacyParams.length}::text[])`)
  }

  const legacy = await queryOptional<{
    id: string
    material_type: string
    title: string
    description: string | null
    file_url: string
    preview_url: string | null
    thumbnail_url: string | null
    created_at: string
  }>(
    `select id, material_type, title, description, file_url, preview_url, thumbnail_url, created_at
     from marketplace_materials
     where ${legacyConditions.join(' and ')}
     order by created_at desc
     limit 100`,
    legacyParams,
  )

  const managedResources: CourseResource[] = (managed?.rows || []).map((row) => ({
    id: row.id,
    resourceType: row.resource_type,
    title: row.title,
    description: row.description,
    language: row.language,
    difficulty: row.difficulty,
    contentOrigin: row.content_origin,
    unitId: row.unit_id,
    topicId: row.topic_id,
    content: row.content,
    fileUrl: row.file_url,
    previewUrl: row.preview_url,
    thumbnailUrl: row.thumbnail_url,
    structured: row.structured || {},
    createdAt: row.created_at,
  }))
  const legacyResources: CourseResource[] = (legacy?.rows || []).map((row) => ({
    id: `legacy:${row.id}`,
    resourceType: mapLegacyMaterialType(row.material_type),
    title: row.title,
    description: row.description,
    language: 'en',
    difficulty: 'general',
    contentOrigin: 'legacy_marketplace',
    unitId: null,
    topicId: null,
    content: null,
    fileUrl: row.file_url,
    previewUrl: row.preview_url,
    thumbnailUrl: row.thumbnail_url,
    structured: {},
    createdAt: row.created_at,
  }))

  return [...managedResources, ...legacyResources]
}

export async function getStudentCourseProgress(userId: string, courseCode: string) {
  const code = normalizeCourseCode(courseCode)
  if (!userId || !code) return null

  const progress = await queryOptional<{
    status: string
    completion_percent: string
    started_at: string | null
    completed_at: string | null
    last_activity_at: string
  }>(
    `select progress.status, progress.completion_percent::text, progress.started_at,
            progress.completed_at, progress.last_activity_at
     from student_course_progress progress
     join courses c on c.id = progress.course_id
     where progress.user_id = $1 and c.code = $2
     limit 1`,
    [userId, code],
  )

  const units = await queryOptional<{
    unit_id: string
    completed: boolean
    progress_percent: string
  }>(
    `select unit_progress.unit_id, unit_progress.completed, unit_progress.progress_percent::text
     from student_unit_progress unit_progress
     join course_units unit on unit.id = unit_progress.unit_id
     join courses c on c.id = unit.course_id
     where unit_progress.user_id = $1 and c.code = $2`,
    [userId, code],
  )

  return {
    course: progress?.rows[0]
      ? {
        status: progress.rows[0].status,
        completionPercent: Number(progress.rows[0].completion_percent),
        startedAt: progress.rows[0].started_at,
        completedAt: progress.rows[0].completed_at,
        lastActivityAt: progress.rows[0].last_activity_at,
      }
      : null,
    units: (units?.rows || []).map((unit) => ({
      unitId: unit.unit_id,
      completed: unit.completed,
      completionPercent: Number(unit.progress_percent),
    })),
  }
}

export async function updateStudentCourseProgress(
  userId: string,
  courseCode: string,
  input: {
    completionPercent?: number
    status?: string
    unitId?: string
    unitCompletionPercent?: number
    resourceId?: string
    eventType?: string
  },
) {
  const code = normalizeCourseCode(courseCode)
  const courseResult = await queryOptional<{ id: string }>(
    `select id from courses where code = $1 limit 1`,
    [code],
  )
  const course = courseResult?.rows[0]
  if (!course) return null

  const completionPercent = Math.min(Math.max(Number(input.completionPercent ?? 0), 0), 100)
  const requestedStatus = String(input.status || '').trim()
  const status = completionPercent >= 100
    ? 'completed'
    : requestedStatus === 'not_started' || requestedStatus === 'in_progress'
      ? requestedStatus
      : completionPercent > 0
        ? 'in_progress'
        : 'not_started'

  await queryOptional(
    `insert into student_course_progress
       (user_id, course_id, status, completion_percent, last_resource_id, started_at, completed_at, last_activity_at, updated_at)
     values ($1, $2, $3, $4, $5::uuid, case when $3 <> 'not_started' then now() else null end,
             case when $3 = 'completed' then now() else null end, now(), now())
     on conflict (user_id, course_id)
     do update set status = excluded.status,
                   completion_percent = excluded.completion_percent,
                   last_resource_id = coalesce(excluded.last_resource_id, student_course_progress.last_resource_id),
                   started_at = coalesce(student_course_progress.started_at, excluded.started_at),
                   completed_at = case when excluded.status = 'completed' then now() else student_course_progress.completed_at end,
                   last_activity_at = now(),
                   updated_at = now()`,
    [userId, course.id, status, completionPercent, input.resourceId || null],
  )

  if (input.unitId) {
    const unitCompletionPercent = Math.min(Math.max(Number(input.unitCompletionPercent ?? completionPercent), 0), 100)
    await queryOptional(
      `insert into student_unit_progress
         (user_id, unit_id, completed, progress_percent, last_activity_at, updated_at)
       select $1, unit.id, $2, $3, now(), now()
       from course_units unit
       where unit.id = $4::uuid and unit.course_id = $5::uuid
       on conflict (user_id, unit_id)
       do update set completed = excluded.completed,
                     progress_percent = excluded.progress_percent,
                     last_activity_at = now(),
                     updated_at = now()`,
      [userId, unitCompletionPercent >= 100, unitCompletionPercent, input.unitId, course.id],
    )
  }

  const eventType = String(input.eventType || 'progress_updated').trim().slice(0, 80)
  await queryOptional(
    `insert into student_learning_events (user_id, course_id, resource_id, event_type, metadata)
     values ($1, $2, $3::uuid, $4, $5::jsonb)`,
    [userId, course.id, input.resourceId || null, eventType, JSON.stringify({ completionPercent })],
  )

  return getStudentCourseProgress(userId, code)
}

export async function recordCourseDemand(
  courseCode: string,
  eventType: 'view' | 'search' | 'download' | 'request' | 'start' | 'complete',
  userId?: string | null,
) {
  const code = normalizeCourseCode(courseCode)
  if (!code) return

  await queryOptional(
    `insert into course_demand_events (course_id, event_type, user_id)
     select id, $2, $3::uuid
     from courses
     where code = $1`,
    [code, eventType, userId || null],
  )
}
