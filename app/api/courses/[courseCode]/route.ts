import { NextRequest, NextResponse } from 'next/server'
import { getCourseDetails, recordCourseDemand } from '@/lib/course-content'

export const runtime = 'nodejs'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ courseCode: string }> },
) {
  const { courseCode } = await context.params
  const course = await getCourseDetails(courseCode)

  if (!course) {
    return NextResponse.json({ error: 'Course not found.' }, { status: 404 })
  }

  void recordCourseDemand(course.code, 'view')
  return NextResponse.json({ course })
}
