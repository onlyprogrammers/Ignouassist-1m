export type CourseMatch = {
  programmeCode: string
  programmeTitle: string
  courseCode: string
  courseTitle: string
  semester: string
}

export function normaliseSearchText(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
}

export function matchesSearchQuery(value: string, query: string) {
  const tokens = normaliseSearchText(query).split(' ').filter(Boolean)
  if (tokens.length === 0) return false
  const haystack = normaliseSearchText(value)
  const compactHaystack = haystack.replace(/\s+/g, '')
  return tokens.every(
    token => haystack.includes(token) || compactHaystack.includes(token.replace(/\s+/g, '')),
  )
}

export function slugFromProgrammeCode(code: string) {
  return code.toLowerCase()
}
