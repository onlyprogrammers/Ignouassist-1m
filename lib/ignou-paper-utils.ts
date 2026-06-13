export function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ')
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

  const uppercaseLetters = programme.match(/[A-Z]/g)
  if (uppercaseLetters && uppercaseLetters.length >= 3) {
    return uppercaseLetters.join('')
  }

  const terms = normalized
    .replace(/[()]/g, '')
    .split(/\s+/)
    .filter((word) => !stopwords.has(word.toLowerCase()))

  if (terms.length === 0) {
    return normalized.toUpperCase()
  }

  if (terms.length === 1) {
    return terms
      .map((piece) => piece[0].toUpperCase())
      .join('')
  }

  const acronym = terms.map((term) => term[0].toUpperCase()).join('')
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
  return {
    year: fallbackYear,
    session: trimmed.replace(fallbackYear, '').trim() || 'Unknown',
  }
}

export function getSessionOrder(session: string) {
  if (/december/i.test(session)) return 1
  if (/june/i.test(session)) return 2
  return 3
}

export function compareYearSession(a: string, b: string) {
  const left = parseYearSession(a)
  const right = parseYearSession(b)
  const yearDiff = parseInt(right.year, 10) - parseInt(left.year, 10)
  if (yearDiff !== 0) return yearDiff
  return getSessionOrder(left.session) - getSessionOrder(right.session)
}
