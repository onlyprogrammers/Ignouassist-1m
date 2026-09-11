import { NextRequest, NextResponse } from 'next/server'
import { renderPdfFirstPageJpeg } from '@/lib/pdf-thumbnail'
import { getS3StorageConfig, uploadBufferToS3 } from '@/lib/s3-storage'
import { requireUser } from '@/lib/access-control'

export const runtime = 'nodejs'
export const maxDuration = 30

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

async function pdfBufferFromRequest(request: NextRequest): Promise<Buffer | null> {
  const contentType = request.headers.get('content-type') || ''

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    if (!file) return null
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return null
    }
    return Buffer.from(await file.arrayBuffer())
  }

  const body = await request.json().catch(() => ({}))
  const sourceUrl = String(body.pdfUrl || '').trim()
  if (!isValidHttpUrl(sourceUrl)) return null

  const pdfResponse = await fetch(sourceUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
  })
  if (!pdfResponse.ok) return null
  return Buffer.from(await pdfResponse.arrayBuffer())
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireUser(request, { validate: true })
    if (access.error) return access.error
    if (!access.session || access.session.userId === 'demo-admin') {
      return NextResponse.json({ error: 'A registered student account is required.' }, { status: 403 })
    }

    const config = getS3StorageConfig()
    if (!config) {
      return NextResponse.json({ error: 'Storage not configured' }, { status: 503 })
    }

    const pdfBuffer = await pdfBufferFromRequest(request)
    if (!pdfBuffer) {
      return NextResponse.json({ error: 'Valid PDF file or URL is required' }, { status: 400 })
    }

    const jpegBuffer = await renderPdfFirstPageJpeg(pdfBuffer)
    const key = `thumbnails/${access.session.userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
    const thumbnailUrl = await uploadBufferToS3(config, key, jpegBuffer, 'image/jpeg')

    return NextResponse.json({ thumbnailUrl })
  } catch (error) {
    console.error('Thumbnail generation failed:', error)
    return NextResponse.json({ error: 'Thumbnail generation failed' }, { status: 500 })
  }
}
