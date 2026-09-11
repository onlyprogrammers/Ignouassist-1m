import { NextRequest, NextResponse } from 'next/server'
import { createMaterialListing, getMaterialListings, getMaterialsByIds } from '@/lib/materials'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { requireUser } from '@/lib/access-control'

export const runtime = 'nodejs'

const supportedMaterialTypes = new Set(['assignment', 'notes', 'pdf', 'book', 'paper', 'course', 'other'])

export async function GET(request: NextRequest) {
  const requestedType = request.nextUrl.searchParams.get('type') || undefined
  const materialType = requestedType === 'note'
    ? 'notes'
    : requestedType === 'question_paper'
      ? 'paper'
      : requestedType
  const status = request.nextUrl.searchParams.get('status') || 'approved'
  const programme = request.nextUrl.searchParams.get('programme') || undefined
  const mine = request.nextUrl.searchParams.get('mine') === 'true'
  const ids = request.nextUrl.searchParams.get('ids')
  const sortBy = request.nextUrl.searchParams.get('sort') === 'popular' ? 'popular' : 'created_at'
  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get('limit') || '12'), 1), 60)
  const light = request.nextUrl.searchParams.get('light') === 'true'
  const recommended = request.nextUrl.searchParams.get('recommended') === 'true'

  if (ids) {
    const materials = await getMaterialsByIds(ids.split(','), status)
    return NextResponse.json({ materials })
  }

  if (mine) {
    const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
    if (!session?.userId) {
      return NextResponse.json({ materials: [] })
    }
    const materials = await getMaterialListings(materialType, status, programme, session.userId, undefined, sortBy, limit, light)
    return NextResponse.json({ materials })
  }

  if (recommended && programme) {
    const materials = await getMaterialListings(materialType, status, programme, undefined, undefined, 'popular', limit, light)
    return NextResponse.json({ materials })
  }

  const materials = await getMaterialListings(materialType, status, programme, undefined, undefined, sortBy, limit, light)
  return NextResponse.json({ materials })
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireUser(request, { validate: true })
    if (access.error) return access.error
    if (!access.session || access.session.userId === 'demo-admin') {
      return NextResponse.json({ error: 'A registered student account is required.' }, { status: 403 })
    }

    const body = await request.json()
    const title = String(body.title || '').trim()
    const fileUrl = String(body.fileUrl || '').trim()
    const rawMaterialType = String(body.materialType || 'assignment').trim()
    const materialType = rawMaterialType === 'note'
      ? 'notes'
      : rawMaterialType === 'question_paper'
        ? 'paper'
        : rawMaterialType
    const priceRupees = Number(body.price || 0)
    const pricePaise = Math.max(0, Math.round(priceRupees * 100))

    if (!title || !fileUrl) {
      return NextResponse.json({ error: 'Title and file URL are required' }, { status: 400 })
    }
    if (!supportedMaterialTypes.has(materialType)) {
      return NextResponse.json({ error: 'Unsupported material type.' }, { status: 400 })
    }

    const rawTags = body.tags
    const tags = Array.isArray(rawTags)
      ? rawTags.map((tag: unknown) => String(tag || '').trim()).filter(Boolean)
      : String(rawTags || '').split(',').map((tag) => tag.trim()).filter(Boolean)

    const listing = await createMaterialListing({
      userId: access.session.userId,
      title,
      description: String(body.description || '').trim(),
      materialType,
      programme: String(body.programme || '').trim(),
      courseCode: String(body.courseCode || '').trim().toUpperCase(),
      subject: String(body.subject || '').trim(),
      semester: String(body.semester || '').trim() || undefined,
      assignmentCode: String(body.assignmentCode || '').trim(),
      session: String(body.session || '').trim(),
      examYear: String(body.examYear || '').trim(),
      examType: String(body.examType || '').trim(),
      accessType: String(body.accessType || (pricePaise > 0 ? 'paid' : 'free')).trim(),
      pricePaise,
      currency: String(body.currency || 'INR').trim().toUpperCase(),
      fileUrl,
      previewUrl: String(body.previewUrl || '').trim(),
      thumbnailUrl: String(body.thumbnailUrl || body.previewUrl || '').trim(),
      tags,
      sellerName: [access.session.firstName, access.session.lastName].filter(Boolean).join(' ') || access.session.email,
      sellerEmail: access.session.email,
    })

    if (listing === 'duplicate') {
      return NextResponse.json({ error: 'This file URL has already been submitted for this material type.' }, { status: 409 })
    }

    if (!listing) {
      return NextResponse.json({ error: 'Database is not enabled or listing could not be saved' }, { status: 503 })
    }

    return NextResponse.json({ success: true, listing }, { status: 201 })
  } catch (error) {
    console.error('Material upload failed:', error)
    return NextResponse.json({ error: 'Material upload failed' }, { status: 500 })
  }
}
