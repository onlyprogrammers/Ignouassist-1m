import { NextRequest, NextResponse } from 'next/server'
import { searchMaterialListings } from '@/lib/materials'
import type { ProgrammeEntry } from '@/lib/programmes'
import { getCourseMatches, getProgrammeMatches } from '@/lib/programme-search'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim() ?? ''
  const type = request.nextUrl.searchParams.get('type') ?? 'all'
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get('limit') || '12'), 1), 40)

  if (!q) {
    return NextResponse.json({
      query: '',
      programmes: [],
      courses: [],
      materials: [],
    })
  }

  const materialType = type === 'assignment' || type === 'notes' ? type : undefined

  const [materials, programmes, courses] = await Promise.all([
    searchMaterialListings(q, { materialType, limit }),
    Promise.resolve(getProgrammeMatches(q)),
    Promise.resolve(getCourseMatches(q)),
  ])

  return NextResponse.json({
    query: q,
    programmes: programmes.map((programme: { programme_code: string; title: string; courses: unknown[] }) => ({
      code: programme.programme_code,
      name: programme.title,
      courseCount: programme.courses.length,
    })),
    courses: courses.slice(0, limit),
    materials: materials.map((item: (typeof materials)[number]) => ({
      id: item.id,
      title: item.title,
      materialType: item.material_type,
      programme: item.programme,
      courseCode: item.course_code,
      semester: item.semester,
      pricePaise: item.price_paise,
    })),
  })
}
