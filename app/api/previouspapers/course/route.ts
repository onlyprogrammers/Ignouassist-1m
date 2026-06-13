import { NextResponse } from 'next/server'
import { getCourseSummary } from '@/lib/ignou-papers'

export const runtime = 'nodejs'

export async function GET(_request: Request) {
  const url = new URL(_request.url)
  const slug = url.searchParams.get('slug')
  if (!slug) {
    return NextResponse.json({ error: 'Missing course slug' }, { status: 400 })
  }

  const course = await getCourseSummary(slug)
  if (!course) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 })
  }

  return NextResponse.json(course)
}
