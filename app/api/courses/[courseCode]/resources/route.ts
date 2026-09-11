import { NextRequest, NextResponse } from 'next/server'
import { getCourseResources } from '@/lib/course-content'
import { getCurrentSession } from '@/lib/auth-server'

export const runtime = 'nodejs'

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ courseCode: string }> },
) {
  const { courseCode } = await context.params
  const session = await getCurrentSession(request)
  const resources = await getCourseResources(courseCode, {
    resourceType: request.nextUrl.searchParams.get('type') || undefined,
    unitId: request.nextUrl.searchParams.get('unitId') || undefined,
    includeAuthenticated: Boolean(session),
  })

  return NextResponse.json({ resources })
}
