import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'
import { createMaterialListing } from '@/lib/materials'

export const runtime = 'nodejs'

function isAdmin(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return session?.role === 'admin' || session?.email === demoEmail
}

function normalizeMaterialType(value: unknown) {
  const materialType = String(value || 'notes').trim()
  if (materialType === 'note') return 'notes'
  if (materialType === 'question_paper') return 'paper'
  return materialType
}

async function approveListing(id: string) {
  await queryOptional(
    `update marketplace_materials set status = 'approved', updated_at = now() where id = $1`,
    [id]
  )
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const title = String(body.title || '').trim()
    const fileUrl = String(body.fileUrl || '').trim()
    const materialType = normalizeMaterialType(body.materialType)
    const priceRupees = Number(body.price || 0)
    const pricePaise = Math.max(0, Math.round(priceRupees * 100))

    if (!title || !fileUrl) {
      return NextResponse.json({ error: 'Title and file URL are required' }, { status: 400 })
    }

    const rawTags = body.tags
    const tags = Array.isArray(rawTags)
      ? rawTags.map((tag: unknown) => String(tag || '').trim()).filter(Boolean)
      : String(rawTags || '').split(',').map((tag) => tag.trim()).filter(Boolean)

    const listing = await createMaterialListing({
      userId: 'demo-admin',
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
      sellerName: String(body.sellerName || 'Admin AI Import').trim(),
      sellerEmail: String(body.sellerEmail || '').trim(),
    })

    if (listing === 'duplicate') {
      const existing = await queryOptional<{ id: string }>(
        `select id from marketplace_materials where material_type = $1 and file_url = $2 limit 1`,
        [materialType, fileUrl]
      )
      const existingId = existing?.rows[0]?.id
      if (existingId) {
        await approveListing(existingId)
        return NextResponse.json({ success: true, listing: { id: existingId }, status: 'approved', duplicate: true })
      }
      return NextResponse.json({ error: 'This PDF already exists, but the record could not be opened.' }, { status: 409 })
    }

    if (!listing) {
      return NextResponse.json({ error: 'Database is not enabled or listing could not be saved' }, { status: 503 })
    }

    await approveListing(listing.id)

    return NextResponse.json({ success: true, listing, status: 'approved' }, { status: 201 })
  } catch (error) {
    console.error('Admin AI material import failed:', error)
    return NextResponse.json({ error: 'Admin AI material import failed' }, { status: 500 })
  }
}
