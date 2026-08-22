import fs from 'fs/promises'
import path from 'path'

export interface IgnouPaper {
  year: string
  school: string
  programme: string
  course_code: string
  course_name: string
  pdf_url: string
  pdf_filename: string
}

export interface CourseSummary {
  course_code: string
  course_name: string
  programme: string
  programmeCode: string
  programmeSlug: string
  courseSlug: string
  totalPapers: number
  latestYear: string
  earliestYear: string
  papers: IgnouPaper[]
  relatedCourses: RelatedCourseItem[]
}

export interface RelatedCourseItem {
  course_code: string
  course_name: string
  courseSlug: string
  totalPapers: number
  latestYear: string
  earliestYear: string
}

export interface ProgrammeSummary {
  programme: string
  programmeCode: string
  programmeSlug: string
  totalCourses: number
  totalPapers: number
  latestYear: string
  earliestYear: string
  courses: ProgrammeCourseItem[]
}

export interface ProgrammeCourseItem {
  course_code: string
  course_name: string
  courseSlug: string
  totalPapers: number
  latestYear: string
  earliestYear: string
}

interface CachedIndex {
  papers?: IgnouPaper[]
  programmeMap?: Map<string, ProgrammeSummary>
  courseMap?: Map<string, CourseSummary>
}

const abbreviationMap: Record<string, string> = {
  'Bachelor of Computer Applications': 'BCA',
  'Masters in Computer Applications': 'MCA',
  'Master of Computer Applications': 'MCA',
  'Bachelor of Commerce': 'BCOM',
  'Bachelor of Arts': 'BAG',
  'Bachelor of Science': 'BSCG',
  'Master of Commerce': 'MCOM',
  'Bachelor of Commerce (General)': 'BCOMG',
  'Bachelor of Arts (General)': 'BAG',
  'Bachelor of Science (General)': 'BSCG',
}

const stopwords = new Set(['of', 'in', 'and', 'the', 'for', 'with', 'to', 'on', 'by', 'under', 'general', 'certificate', 'diploma', 'post', 'graduate'])
let cached: CachedIndex = {}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function makeSlug(value: string) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function makeProgrammeCode(programme: string) {
  const normalized = normalizeText(programme)
  const exact = abbreviationMap[normalized]
  if (exact) return exact

  const abbreviationMatches = Array.from(normalized.matchAll(/[A-Z]/g)).map((match) => match[0])
  if (abbreviationMatches.length >= 3) {
    return abbreviationMatches.join('')
  }

  const terms = normalized
    .replace(/[()]/g, '')
    .split(/\s+/)
    .filter((word) => !stopwords.has(word.toLowerCase()))

  if (terms.length === 0) {
    return normalized.toUpperCase()
  }

  if (terms.length === 1) {
    return terms[0]
      .split(/[^A-Za-z0-9]/)
      .filter(Boolean)
      .map((piece) => piece[0].toUpperCase())
      .join('')
  }

  const acronym = terms
    .filter(Boolean)
    .map((term) => term[0].toUpperCase())
    .join('')
  return acronym.length >= 2 ? acronym : normalized.toUpperCase()
}

export function makeProgrammeSlug(programme: string) {
  const code = makeProgrammeCode(programme)
  if (code.length <= 5) {
    return code.toLowerCase()
  }
  return makeSlug(programme)
}

export function makeCourseSlug(courseCode: string) {
  return normalizeText(courseCode).toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

export function parseYearSession(label: string) {
  const trimmed = normalizeText(label)
  const match = trimmed.match(/^(June|December)\s+(\d{4})$/i)
  if (match) {
    return {
      year: match[2],
      session: match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase(),
    }
  }

  const fallbackYear = trimmed.match(/(\d{4})/)?.[1] ?? trimmed
  return { year: fallbackYear, session: trimmed.replace(fallbackYear, '').trim() || 'Unknown' }
}

function getSessionOrder(session: string) {
  if (/december/i.test(session)) return 1
  if (/june/i.test(session)) return 2
  return 3
}

function compareYearSession(a: string, b: string) {
  const left = parseYearSession(a)
  const right = parseYearSession(b)
  const yearDiff = parseInt(right.year, 10) - parseInt(left.year, 10)
  if (yearDiff !== 0) return yearDiff
  return getSessionOrder(left.session) - getSessionOrder(right.session)
}

async function loadRawPapers(): Promise<IgnouPaper[]> {
  if (cached.papers) return cached.papers
  const filePath = path.join(process.cwd(), 'public', 'ignou_question_papers.json')
  const raw = await fs.readFile(filePath, 'utf-8')
  const papers = JSON.parse(raw) as IgnouPaper[]
  cached.papers = papers.map((paper) => ({
    year: normalizeText(paper.year),
    school: normalizeText(paper.school || ''),
    programme: normalizeText(paper.programme),
    course_code: normalizeText(paper.course_code).toUpperCase(),
    course_name: normalizeText(paper.course_name),
    pdf_url: paper.pdf_url.trim(),
    pdf_filename: normalizeText(paper.pdf_filename),
  }))
  return cached.papers
}

export async function buildQuestionPaperIndexes() {
  if (cached.programmeMap && cached.courseMap) {
    return {
      programmeMap: cached.programmeMap,
      courseMap: cached.courseMap,
    }
  }

  const papers = await loadRawPapers()
  const programmeMap = new Map<string, ProgrammeSummary>()
  const courseMap = new Map<string, CourseSummary>()

  const courseSeen = new Map<string, Set<string>>()

  for (const paper of papers) {
    const programmeSlug = makeProgrammeSlug(paper.programme)
    const programmeCode = makeProgrammeCode(paper.programme)
    const courseSlug = makeCourseSlug(paper.course_code)
    const yearLabel = paper.year

    let programmeSummary = programmeMap.get(programmeSlug)
    if (!programmeSummary) {
      programmeSummary = {
        programme: paper.programme,
        programmeCode,
        programmeSlug,
        totalCourses: 0,
        totalPapers: 0,
        latestYear: yearLabel,
        earliestYear: yearLabel,
        courses: [],
      }
      programmeMap.set(programmeSlug, programmeSummary)
    }

    if (programmeSummary.latestYear && compareYearSession(yearLabel, programmeSummary.latestYear) < 0) {
      programmeSummary.latestYear = yearLabel
    }
    if (programmeSummary.earliestYear && compareYearSession(yearLabel, programmeSummary.earliestYear) > 0) {
      programmeSummary.earliestYear = yearLabel
    } else if (!programmeSummary.latestYear) {
      programmeSummary.latestYear = yearLabel
    }

    let courseSummary = courseMap.get(courseSlug)
    if (!courseSummary) {
      courseSummary = {
        course_code: paper.course_code,
        course_name: paper.course_name,
        programme: paper.programme,
        programmeCode,
        programmeSlug,
        courseSlug,
        totalPapers: 0,
        latestYear: yearLabel,
        earliestYear: yearLabel,
        papers: [],
        relatedCourses: [],
      }
      courseMap.set(courseSlug, courseSummary)
    }

    if (courseSummary.latestYear && compareYearSession(yearLabel, courseSummary.latestYear) < 0) {
      courseSummary.latestYear = yearLabel
    }
    if (courseSummary.earliestYear && compareYearSession(yearLabel, courseSummary.earliestYear) > 0) {
      courseSummary.earliestYear = yearLabel
    } else if (!courseSummary.latestYear) {
      courseSummary.latestYear = yearLabel
    }

    const seen = courseSeen.get(courseSlug) ?? new Set()
    const isNewPaper = !seen.has(paper.pdf_url)
    if (isNewPaper) {
      courseSummary.papers.push(paper)
      courseSummary.totalPapers += 1
      seen.add(paper.pdf_url)
      courseSeen.set(courseSlug, seen)
    }

    if (isNewPaper) {
      programmeSummary.totalPapers += 1
    }

    const programmeCourseKey = `${programmeSlug}:${courseSlug}`
    if (!programmeSummary.courses.some((item) => item.courseSlug === courseSlug)) {
      programmeSummary.courses.push({
        course_code: paper.course_code,
        course_name: paper.course_name,
        courseSlug,
        totalPapers: 0,
        latestYear: yearLabel,
        earliestYear: yearLabel,
      })
    }
  }

  for (const programme of programmeMap.values()) {
    const courseTotals = new Map<string, { totalPapers: number; latestYear: string }>()
    for (const course of programme.courses) {
      const fullCourse = courseMap.get(course.courseSlug)
      if (!fullCourse) continue
      course.totalPapers = fullCourse.totalPapers
      course.latestYear = fullCourse.latestYear
      course.earliestYear = fullCourse.earliestYear
      courseTotals.set(course.courseSlug, {
        totalPapers: fullCourse.totalPapers,
        latestYear: fullCourse.latestYear,
      })
    }
    programme.courses.sort((a, b) => {
      if (b.totalPapers !== a.totalPapers) return b.totalPapers - a.totalPapers
      return a.course_code.localeCompare(b.course_code)
    })
    programme.totalCourses = programme.courses.length
    if (!programme.latestYear && programme.courses.length > 0) {
      programme.latestYear = programme.courses[0].latestYear
    }
  }

  for (const course of courseMap.values()) {
    const programme = programmeMap.get(course.programmeSlug)
    if (!programme) continue
    course.relatedCourses = programme.courses
      .filter((item) => item.courseSlug !== course.courseSlug)
      .slice(0, 6)
  }

  cached.programmeMap = programmeMap
  cached.courseMap = courseMap
  return { programmeMap, courseMap }
}

export async function getProgrammeSummary(slug: string) {
  const { programmeMap } = await buildQuestionPaperIndexes()
  const normalized = slug.toLowerCase()
  if (programmeMap?.has(normalized)) return programmeMap.get(normalized)!

  for (const programme of programmeMap?.values() ?? []) {
    if (programme.programmeCode.toLowerCase() === normalized) {
      return programme
    }
  }
  return null
}

function normalizeCourseSlugInput(slug: string) {
  const cleaned = makeCourseSlug(slug)
  if (cleaned.endsWith('-previous-year-question-papers')) {
    return cleaned.replace(/-previous-year-question-papers$/, '')
  }
  const trailingMatch = cleaned.match(/([a-z]{2,}[a-z0-9]*-\d{2,4})$/)
  if (trailingMatch) {
    return trailingMatch[1]
  }
  return cleaned
}

export async function getCourseSummary(slug: string) {
  const { courseMap } = await buildQuestionPaperIndexes()
  const normalized = normalizeCourseSlugInput(slug)
  return courseMap?.get(normalized) ?? null
}

export async function getPopularProgrammeSummaries(limit = 12) {
  const { programmeMap } = await buildQuestionPaperIndexes()
  return Array.from(programmeMap?.values() ?? [])
    .sort((a, b) => b.totalPapers - a.totalPapers)
    .slice(0, limit)
}

export async function getPopularCourseSummaries(limit = 12) {
  const { courseMap } = await buildQuestionPaperIndexes()
  return Array.from(courseMap?.values() ?? [])
    .sort((a, b) => b.totalPapers - a.totalPapers)
    .slice(0, limit)
}
