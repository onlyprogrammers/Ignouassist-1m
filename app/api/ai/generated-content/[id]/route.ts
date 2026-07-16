import { NextRequest, NextResponse } from 'next/server'
import { queryOptional } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  const result = await queryOptional<{ title: string; content: string; course_code: string | null; programme: string | null }>(
    `select title, content, course_code, programme
     from ai_generated_content
     where id = $1 and status in ('saved', 'published')
     limit 1`,
    [id],
  )

  const item = result?.rows[0]
  if (!item) {
    return NextResponse.json({ error: 'Generated notes not found.' }, { status: 404 })
  }

  const filename = `${item.course_code || item.programme || 'ignou'}-${item.title}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80)

  return new NextResponse(item.content, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'content-disposition': `attachment; filename="${filename || 'ai-notes'}.txt"`,
    },
  })
}
