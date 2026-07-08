export const previousPapersPath = '/ignou-previous-year-question-papers'

export function previousPapersProgrammePath(slug: string) {
  return `${previousPapersPath}/programme/${slug}`
}

export function previousPapersCoursePath(slug: string) {
  const normalized = slug.endsWith('-previous-year-question-papers')
    ? slug
    : `${slug}-previous-year-question-papers`
  return `${previousPapersPath}/course/${normalized}`
}
