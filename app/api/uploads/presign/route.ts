import { NextRequest, NextResponse } from 'next/server'
import { requireUser } from '@/lib/access-control'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const access = await requireUser(request, { validate: true })
    if (access.error) return access.error
    if (!access.session || access.session.userId === 'demo-admin') {
      return NextResponse.json({ error: 'A registered student account is required.' }, { status: 403 })
    }

    const body = await request.json()
    const { fileName, contentType } = body
    const folder: string = body.folder === 'thumbnails' ? 'thumbnails' : 'materials'

    const bucket = process.env.MATERIALS_S3_BUCKET

    if (!bucket || bucket === 'your-private-or-public-materials-bucket') {
      return NextResponse.json(
        { error: 'File storage is not configured. Add MATERIALS_S3_BUCKET to your Vercel environment variables.' },
        { status: 503 }
      )
    }

    if (!fileName || !contentType) {
      return NextResponse.json({ error: 'fileName and contentType are required' }, { status: 400 })
    }
    if (!['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(contentType)) {
      return NextResponse.json({ error: 'Only PDF and image files are allowed.' }, { status: 400 })
    }

    const accessKeyId = process.env.AWS_ACCESS_KEY_ID
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY

    if (!accessKeyId || !secretAccessKey) {
      return NextResponse.json(
        { error: 'AWS credentials are not configured. Add AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY to Vercel environment variables.' },
        { status: 503 }
      )
    }

    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
    const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')
    const region = process.env.AWS_REGION || 'ap-south-1'

    const s3 = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
        ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {}),
      },
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })

    const safeName = String(fileName).replace(/[^a-z0-9_.-]/gi, '-').toLowerCase()
    const key = `${folder}/${access.session.userId}/${Date.now()}-${safeName}`

    const uploadUrl = await getSignedUrl(s3, new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    }), { expiresIn: 60 * 15 })

    return NextResponse.json({
      uploadUrl,
      fileUrl: `https://${bucket}.s3.${region}.amazonaws.com/${key}`,
      maxSizeBytes: 50 * 1024 * 1024,
    })
  } catch (error) {
    console.error('Presign failed:', error)
    return NextResponse.json({ error: 'Upload URL could not be created' }, { status: 500 })
  }
}
