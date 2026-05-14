import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const { fileName, contentType } = await request.json()
    const bucket = process.env.MATERIALS_S3_BUCKET

    if (!bucket || bucket === 'your-private-or-public-materials-bucket') {
      return NextResponse.json(
        { error: 'File storage is not configured. Set MATERIALS_S3_BUCKET in your .env file.' },
        { status: 503 }
      )
    }

    if (!fileName || !contentType) {
      return NextResponse.json({ error: 'fileName and contentType are required' }, { status: 400 })
    }

    const accessKeyId = process.env.AWS_ACCESS_KEY_ID
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY

    if (!accessKeyId || !secretAccessKey) {
      return NextResponse.json(
        { error: 'AWS credentials are not configured. Add AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY to your .env file.' },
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
      // Disable automatic checksum — prevents x-amz-checksum-crc32 being added
      // to presigned URLs which causes 403s on some bucket configurations
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })

    const key = `materials/${Date.now()}-${String(fileName).replace(/[^a-z0-9_.-]/gi, '-')}`

    const uploadUrl = await getSignedUrl(s3, new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    }), { expiresIn: 60 * 5 })

    return NextResponse.json({
      uploadUrl,
      fileUrl: `https://${bucket}.s3.${region}.amazonaws.com/${key}`,
    })
  } catch (error) {
    console.error('Presign failed:', error)
    return NextResponse.json({ error: 'Upload URL could not be created' }, { status: 500 })
  }
}
