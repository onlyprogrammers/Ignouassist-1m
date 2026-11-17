import { getDistinctProgrammes } from '@/lib/materials'
import { getAllProgrammes } from '@/lib/programmes'

export type ProgrammeDirectoryItem = {
  code: string
  name: string
  slug: string
  count?: number
  courseCount: number
}

const FEATURED_PROGRAMME_CODES = ['BCA', 'MCA', 'BA', 'BCOM', 'BBA'] as const

function normalizeProgrammeKey(code: string) {
  return code.toUpperCase().trim()
}

function programmeLookupKey(code: string) {
  return normalizeProgrammeKey(code)
    .replace(/_NEWOL$/, '')
    .replace(/_NEW$/, '')
    .replace(/OL$/, '')
}

function buildCountMap(dbRows: { programme: string; count: string }[]) {
  const counts = new Map<string, number>()
  for (const row of dbRows) {
    const count = Number.parseInt(row.count, 10) || 0
    const keys = new Set([
      normalizeProgrammeKey(row.programme),
      programmeLookupKey(row.programme),
    ])
    for (const key of keys) {
      const existing = counts.get(key) ?? 0
      counts.set(key, Math.max(existing, count))
    }
  }
  return counts
}

function resolveMaterialCount(code: string, counts: Map<string, number>) {
  const direct = counts.get(normalizeProgrammeKey(code))
  if (direct !== undefined) return direct
  return counts.get(programmeLookupKey(code)) ?? 0
}

async function loadMaterialCounts(materialType: 'assignment' | 'notes') {
  return Promise.race([
    getDistinctProgrammes(materialType),
    new Promise<{ programme: string; count: string }[]>(resolve => {
      setTimeout(() => resolve([]), 3000)
    }),
  ])
}

export async function buildProgrammeDirectory(
  materialType: 'assignment' | 'notes',
): Promise<{ popularPrograms: ProgrammeDirectoryItem[]; otherPrograms: ProgrammeDirectoryItem[] }> {
  const [dbRows, catalogue] = await Promise.all([
    loadMaterialCounts(materialType),
    Promise.resolve(getAllProgrammes()),
  ])

  const counts = buildCountMap(dbRows)
  const allPrograms: ProgrammeDirectoryItem[] = catalogue.map(programme => ({
    code: programme.programme_code,
    name: programme.title,
    slug: programme.programme_code.toLowerCase(),
    count: resolveMaterialCount(programme.programme_code, counts),
    courseCount: programme.courses.length,
  }))

  const used = new Set<string>()
  const popularPrograms: ProgrammeDirectoryItem[] = []

  const byDbCount = [...allPrograms]
    .filter(program => (program.count ?? 0) > 0)
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || a.name.localeCompare(b.name))

  for (const program of byDbCount) {
    if (popularPrograms.length >= 5) break
    popularPrograms.push(program)
    used.add(normalizeProgrammeKey(program.code))
  }

  for (const featuredCode of FEATURED_PROGRAMME_CODES) {
    if (popularPrograms.length >= 5) break
    const match = allPrograms.find(
      program =>
        !used.has(normalizeProgrammeKey(program.code)) &&
        programmeLookupKey(program.code) === featuredCode,
    )
    if (match) {
      popularPrograms.push(match)
      used.add(normalizeProgrammeKey(match.code))
    }
  }

  while (popularPrograms.length < 5) {
    const next = allPrograms.find(program => !used.has(normalizeProgrammeKey(program.code)))
    if (!next) break
    popularPrograms.push(next)
    used.add(normalizeProgrammeKey(next.code))
  }

  const otherPrograms = allPrograms
    .filter(program => !used.has(normalizeProgrammeKey(program.code)))
    .sort((a, b) => {
      const countDiff = (b.count ?? 0) - (a.count ?? 0)
      if (countDiff !== 0) return countDiff
      return a.name.localeCompare(b.name)
    })

  return { popularPrograms, otherPrograms }
}
