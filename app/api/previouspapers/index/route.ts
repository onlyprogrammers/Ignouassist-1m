import { NextResponse } from 'next/server'
import { buildQuestionPaperIndexes, getPopularProgrammeSummaries, getPopularCourseSummaries } from '@/lib/ignou-papers'

export const runtime = 'nodejs'

export async function GET() {
  const { programmeMap, courseMap } = await buildQuestionPaperIndexes()

  return NextResponse.json({
    programmes: Array.from(programmeMap.values()),
    courses: Array.from(courseMap.values()).map((course) => ({
      course_code: course.course_code,
      course_name: course.course_name,
      courseSlug: course.courseSlug,
      programme: course.programme,
      programmeCode: course.programmeCode,
      programmeSlug: course.programmeSlug,
      totalPapers: course.totalPapers,
      latestYear: course.latestYear,
      earliestYear: course.earliestYear,
    })),
    popularProgrammes: await getPopularProgrammeSummaries(12),
    popularCourses: await getPopularCourseSummaries(12),
  })
}
