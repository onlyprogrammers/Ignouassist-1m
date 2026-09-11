import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth-server'
import { requireUser } from '@/lib/access-control'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

const allowedTypes = new Set([
  'doubt',
  'exam-answer',
  'summary',
  'mcq',
  'flashcards',
  'important-questions',
  'study-plan',
  'paper-solve',
  'translate',
  'revision-sheet',
  'notes',
])

function parseTags(value: unknown) {
  if (Array.isArray(value)) {
    return value.map((tag) => String(tag || '').trim()).filter(Boolean)
  }
  return String(value || '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

function parseSourceIds(value: unknown) {
  if (!Array.isArray(value)) return []
  return Array.from(new Set(value.map((id) => String(id || '').trim()).filter(Boolean))).slice(0, 100)
}

export async function GET(request: NextRequest) {
  const session = await getCurrentSession(request)
  if (!session?.userId) {
    return NextResponse.json({ items: [] })
  }

  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get('limit') || '30'), 1), 100)
  const type = request.nextUrl.searchParams.get('type')

  const result = await queryOptional(
    `select id, content_type, title, prompt, content, structured, programme, course_code, tags,
            source_ids, verification_status, review_status, review_notes, publish_requested,
            status, created_at
     from ai_generated_content
     where user_id = $1 and ($2::text is null or content_type = $2)
     order by created_at desc
     limit $3`,
    [session.userId, type || null, limit],
  )

  return NextResponse.json({ items: result?.rows || [] })
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireUser(request, { validate: true })
    if (access.error) return access.error
    if (!access.session || access.session.userId === 'demo-admin') {
      return NextResponse.json({ error: 'A registered student account is required.' }, { status: 403 })
    }

    const body = await request.json()

    const contentType = String(body.contentType || body.type || '').trim()
    const title = String(body.title || '').trim()
    const prompt = String(body.prompt || '').trim()
    const content = String(body.content || '').trim()
    const programme = String(body.programme || body.program || '').trim()
    const courseCode = String(body.courseCode || '').trim().toUpperCase()
    const structured = body.structured && typeof body.structured === 'object' ? body.structured : {}
    const pdfFileUrl = String(body.pdfFileUrl || '').trim()
    const pdfThumbnailUrl = String(body.pdfThumbnailUrl || '').trim()
    const tags = parseTags(body.tags)
    const sourceIds = parseSourceIds(body.sourceIds)
    const publishToNotes = Boolean(body.publishToNotes)
    const aiProvider = String(body.aiProvider || '').trim().slice(0, 100)
    const aiModel = String(body.aiModel || '').trim().slice(0, 160)

    if (!allowedTypes.has(contentType)) {
      return NextResponse.json({ error: 'Unsupported AI content type.' }, { status: 400 })
    }

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required.' }, { status: 400 })
    }

    const structuredWithFiles = {
      ...structured,
      ...(pdfFileUrl ? { pdfFileUrl } : {}),
      ...(pdfThumbnailUrl ? { pdfThumbnailUrl } : {}),
    }

    const result = await queryOptional(
      `insert into ai_generated_content
       (user_id, course_id, content_type, title, prompt, content, structured, programme, course_code, tags,
        source_ids, verification_status, review_status, ai_provider, ai_model, publish_requested,
        status, created_at, updated_at)
       values ($1, (select id from courses where code = $8 limit 1), $2, $3, $4, $5, $6::jsonb, $7, $8,
               $9::jsonb, $10::jsonb, 'unverified', 'pending_review', $11, $12, $13, 'saved', now(), now())
       returning id, content_type, title, programme, course_code, source_ids, verification_status,
                 review_status, publish_requested, status, created_at`,
      [
        access.session.userId,
        contentType,
        title,
        prompt,
        content,
        JSON.stringify(structuredWithFiles),
        programme || null,
        courseCode || null,
        JSON.stringify(tags),
        JSON.stringify(sourceIds),
        aiProvider || null,
        aiModel || null,
        publishToNotes,
      ],
    )

    if (!result) {
      return NextResponse.json({ error: 'Database is not enabled or content could not be saved.' }, { status: 503 })
    }

    const savedItem = result.rows[0]

    return NextResponse.json({
      success: true,
      item: savedItem,
      material: null,
      reviewRequired: publishToNotes,
    }, { status: 201 })
  } catch (error) {
    console.error('AI generated content save failed:', error)
    return NextResponse.json({ error: 'AI generated content save failed.' }, { status: 500 })
  }
}
