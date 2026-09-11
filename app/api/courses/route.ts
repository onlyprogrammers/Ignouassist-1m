import { NextRequest, NextResponse } from 'next/server'
import { listCourses } from '@/lib/course-content'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const courses = await listCourses({
    programme: request.nextUrl.searchParams.get('programme') || undefined,
    query: request.nextUrl.searchParams.get('q') || undefined,
    limit: Number(request.nextUrl.searchParams.get('limit') || '60'),
  })

  return NextResponse.json({ courses })
}
