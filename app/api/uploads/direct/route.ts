import { NextRequest, NextResponse } from 'next/server'
import { getS3StorageConfig, uploadBufferToS3, uploadPdfThumbnail, uploadBufferToPdfRest } from '@/lib/s3-storage'
import { requireUser } from '@/lib/access-control'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const access = await requireUser(request, { validate: true })
    if (access.error) return access.error
    if (!access.session || access.session.userId === 'demo-admin') {
      return NextResponse.json({ error: 'A registered student account is required.' }, { status: 403 })
    }

    const config = getS3StorageConfig()
    if (!config) {
      return NextResponse.json({ error: 'File storage is not configured.' }, { status: 503 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif']
    const contentType = file.type || 'application/octet-stream'
    if (!allowedTypes.includes(contentType)) {
      return NextResponse.json({ error: 'Only PDF and image files are allowed.' }, { status: 400 })
    }

    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File too large. Maximum size is 50MB.' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const safeName = String(file.name).replace(/[^a-z0-9_.-]/gi, '-').toLowerCase()
    const folder = contentType.startsWith('image/') ? 'thumbnails' : 'materials'
    const key = `${folder}/${access.session.userId}/${Date.now()}-${safeName}`

    let fileUrl: string | null = null
    try {
      fileUrl = await uploadBufferToS3(config, key, buffer, contentType)
    } catch (error) {
      console.error('S3 upload failed, attempting PdfRest fallback:', error instanceof Error ? error.message : error)
      // Attempt PdfRest upload as a fallback
      const fallback = await uploadBufferToPdfRest(buffer, String(file.name))
      if (fallback) {
        fileUrl = fallback
      } else {
        // rethrow original error for outer handler to catch
        throw error
      }
    }

    let thumbnailUrl: string | null = null
    if (contentType === 'application/pdf') {
      thumbnailUrl = await uploadPdfThumbnail(buffer)
    }

    return NextResponse.json({ fileUrl, thumbnailUrl })
  } catch (error) {
    console.error('Direct upload failed:', error)
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 })
  }
}
