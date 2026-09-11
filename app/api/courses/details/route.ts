import { NextRequest, NextResponse } from 'next/server'
import { getCourseDetails, recordCourseDemand } from '@/lib/course-content'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const courseCode = request.nextUrl.searchParams.get('courseCode') || request.nextUrl.searchParams.get('code')
  if (!courseCode) {
    return NextResponse.json({ error: 'courseCode is required.' }, { status: 400 })
  }

  const details = await getCourseDetails(courseCode)
  if (!details) {
    return NextResponse.json({ details: null }, { status: 404 })
  }

  void recordCourseDemand(details.code, 'view')
  return NextResponse.json({ details })
}
