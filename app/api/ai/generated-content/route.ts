import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'
import { createMaterialListing } from '@/lib/materials'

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

export async function GET(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  if (!session?.userId) {
    return NextResponse.json({ items: [] })
  }

  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get('limit') || '30'), 1), 100)
  const type = request.nextUrl.searchParams.get('type')

  const result = await queryOptional(
    `select id, content_type, title, prompt, content, structured, programme, course_code, tags, status, created_at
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
    const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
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
    const publishToNotes = Boolean(body.publishToNotes)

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

    const result = await queryOptional<{
      id: string
      content_type: string
      title: string
      programme: string | null
      course_code: string | null
      status: string
      created_at: string
    }>(
      `insert into ai_generated_content
       (user_id, content_type, title, prompt, content, structured, programme, course_code, tags, status, created_at, updated_at)
       values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9::jsonb, 'saved', now(), now())
       returning id, content_type, title, programme, course_code, status, created_at`,
      [
        session?.userId || null,
        contentType,
        title,
        prompt,
        content,
        JSON.stringify(structuredWithFiles),
        programme || null,
        courseCode || null,
        JSON.stringify(tags),
      ],
    )

    if (!result) {
      return NextResponse.json({ error: 'Database is not enabled or content could not be saved.' }, { status: 503 })
    }

    const savedItem = result.rows[0]
    let material: { id: string } | 'duplicate' | null = null

    if (publishToNotes && ['summary', 'notes', 'revision-sheet'].includes(contentType)) {
      material = await createMaterialListing({
        userId: session?.userId || undefined,
        title,
        description: prompt || `AI generated IGNOU notes${courseCode ? ` for ${courseCode}` : ''}.`,
        materialType: 'notes',
        programme: programme || undefined,
        courseCode: courseCode || undefined,
        subject: courseCode || undefined,
        accessType: 'free',
        pricePaise: 0,
        fileUrl: pdfFileUrl || `/api/ai/generated-content/${savedItem.id}`,
        previewUrl: pdfThumbnailUrl || '/study-deals/notes.png',
        thumbnailUrl: pdfThumbnailUrl || '/study-deals/notes.png',
        tags: [...new Set(['ai-generated', 'visual-notes', ...tags])],
        sellerName: 'AI Study Assistant',
      })

      if (material && material !== 'duplicate') {
        await queryOptional(
          `update marketplace_materials set status = 'approved', updated_at = now() where id = $1`,
          [material.id],
        )
        await queryOptional(
          `update ai_generated_content set status = 'published', updated_at = now() where id = $1`,
          [savedItem.id],
        )
        savedItem.status = 'published'
      }
    }

    return NextResponse.json({ success: true, item: savedItem, material }, { status: 201 })
  } catch (error) {
    console.error('AI generated content save failed:', error)
    return NextResponse.json({ error: 'AI generated content save failed.' }, { status: 500 })
  }
}
