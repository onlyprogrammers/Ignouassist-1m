import { getAllProgrammes, type ProgrammeEntry } from '@/lib/programmes'
import {
  type CourseMatch,
  matchesSearchQuery,
  slugFromProgrammeCode,
} from '@/lib/programme-search-utils'

export type { CourseMatch } from '@/lib/programme-search-utils'
export { matchesSearchQuery, normaliseSearchText, slugFromProgrammeCode } from '@/lib/programme-search-utils'

export function getProgrammeMatches(query: string, programmes: ProgrammeEntry[] = getAllProgrammes()) {
  if (!query.trim()) return []
  return programmes
    .filter(programme => matchesSearchQuery(`${programme.programme_code} ${programme.title}`, query))
    .slice(0, 12)
}

export function getCourseMatches(query: string, programmes: ProgrammeEntry[] = getAllProgrammes()) {
  if (!query.trim()) return []

  const seen = new Set<string>()
  const matches: CourseMatch[] = []

  for (const programme of programmes) {
    for (const course of programme.courses) {
      const key = `${programme.programme_code}-${course.course_code}`
      if (seen.has(key)) continue

      if (
        matchesSearchQuery(
          `${course.course_code} ${course.course_title} ${programme.programme_code} ${programme.title}`,
          query,
        )
      ) {
        seen.add(key)
        matches.push({
          programmeCode: programme.programme_code,
          programmeTitle: programme.title,
          courseCode: course.course_code,
          courseTitle: course.course_title,
          semester: course.semester,
        })
      }

      if (matches.length >= 24) return matches
    }
  }

  return matches
}
