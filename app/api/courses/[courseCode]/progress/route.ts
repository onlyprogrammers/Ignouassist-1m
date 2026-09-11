import { NextRequest, NextResponse } from 'next/server'
import {
  getStudentCourseProgress,
  updateStudentCourseProgress,
} from '@/lib/course-content'
import { requireUser } from '@/lib/access-control'

export const runtime = 'nodejs'

function isPersistedUser(userId: string) {
  return userId !== 'demo-admin'
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ courseCode: string }> },
) {
  const access = await requireUser(request, { validate: true })
  if (access.error) return access.error
  if (!access.session || !isPersistedUser(access.session.userId)) {
    return NextResponse.json({ error: 'A registered student account is required.' }, { status: 403 })
  }

  const { courseCode } = await context.params
  const progress = await getStudentCourseProgress(access.session.userId, courseCode)
  return NextResponse.json({ progress })
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ courseCode: string }> },
) {
  const access = await requireUser(request, { validate: true })
  if (access.error) return access.error
  if (!access.session || !isPersistedUser(access.session.userId)) {
    return NextResponse.json({ error: 'A registered student account is required.' }, { status: 403 })
  }

  const { courseCode } = await context.params
  const body = await request.json().catch(() => ({}))
  const progress = await updateStudentCourseProgress(access.session.userId, courseCode, {
    completionPercent: body.completionPercent,
    status: body.status,
    unitId: typeof body.unitId === 'string' ? body.unitId : undefined,
    unitCompletionPercent: body.unitCompletionPercent,
    resourceId: typeof body.resourceId === 'string' ? body.resourceId : undefined,
    eventType: typeof body.eventType === 'string' ? body.eventType : undefined,
  })

  if (!progress) {
    return NextResponse.json({ error: 'Course not found or progress could not be saved.' }, { status: 404 })
  }

  return NextResponse.json({ progress })
}
