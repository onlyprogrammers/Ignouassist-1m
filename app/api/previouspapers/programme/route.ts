import { NextResponse } from 'next/server'
import { getProgrammeSummary } from '@/lib/ignou-papers'

export const runtime = 'nodejs'

export async function GET(_request: Request) {
  const url = new URL(_request.url)
  const slug = url.searchParams.get('slug')
  if (!slug) {
    return NextResponse.json({ error: 'Missing programme slug' }, { status: 400 })
  }

  const programme = await getProgrammeSummary(slug)
  if (!programme) {
    return NextResponse.json({ error: 'Programme not found' }, { status: 404 })
  }

  return NextResponse.json(programme)
}
