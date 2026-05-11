import { NextRequest, NextResponse } from 'next/server'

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

/**
 * Extract Google Drive file ID from various Drive URL formats.
 */
function extractGoogleDriveId(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (!parsed.hostname.includes('google.com')) return null

    const pathMatch = parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]{10,})/)
    if (pathMatch) return pathMatch[1]

    const idParam = parsed.searchParams.get('id')
    if (idParam && idParam.length >= 10) return idParam

    return null
  } catch {
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()
    const sourceUrl = String(url || '').trim()

    if (!isValidHttpUrl(sourceUrl)) {
      return NextResponse.json({ error: 'Valid URL is required' }, { status: 400 })
    }

    const bucket = process.env.MATERIALS_S3_BUCKET
    if (!bucket) {
      return NextResponse.json({ error: 'Storage is not configured' }, { status: 503 })
    }

    // Resolve Google Drive links to a direct download URL
    const driveId = extractGoogleDriveId(sourceUrl)
    const fetchUrl = driveId
      ? `https://drive.google.com/uc?export=download&id=${driveId}&confirm=t`
      : sourceUrl

    // For non-Drive links, do a HEAD check first
    if (!driveId) {
      const headRes = await fetch(fetchUrl, {
        method: 'HEAD',
        headers: { 'User-Agent': 'Mozilla/5.0' },
      }).catch(() => null)

      const contentTypeHead = headRes?.headers.get('content-type') || ''
      const isPdfByHead = contentTypeHead.includes('pdf') || /\.pdf($|\?)/i.test(fetchUrl)

      if (!isPdfByHead && headRes?.ok) {
        return NextResponse.json({ error: 'This link does not appear to be a PDF file.' }, { status: 400 })
      }
    }

    const response = await fetch(fetchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        // Google Drive sometimes requires a cookie confirmation for large files;
        // the confirm=t param above handles most cases.
      },
      redirect: 'follow',
    })

    if (!response.ok) {
      return NextResponse.json({ error: `Could not fetch URL (${response.status})` }, { status: 502 })
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream'
    const isPdf =
      contentType.includes('pdf') ||
      /\.pdf($|\?)/i.test(fetchUrl) ||
      driveId !== null // trust Drive links

    if (!isPdf) {
      return NextResponse.json({ error: 'URL does not appear to be a PDF file.' }, { status: 400 })
    }

    const buffer = await response.arrayBuffer()

    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
    const region = process.env.AWS_REGION || 'ap-south-1'

    const accessKeyId = process.env.AWS_ACCESS_KEY_ID
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY

    if (!accessKeyId || !secretAccessKey) {
      return NextResponse.json(
        { error: 'AWS credentials are not configured. Add AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY to your .env file.' },
        { status: 503 }
      )
    }

    const s3 = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
        ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {}),
      },
    })
    const key = `materials/${Date.now()}-imported.pdf`

    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: Buffer.from(buffer),
      ContentType: 'application/pdf',
    }))

    const fileUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`
    const thumbnailUrl = `https://api.microlink.io/?url=${encodeURIComponent(fileUrl)}&screenshot=true&meta=false&embed=screenshot.url`

    return NextResponse.json({ fileUrl, thumbnailUrl })
  } catch (error) {
    console.error('from-url upload failed:', error)
    return NextResponse.json({ error: 'Failed to upload PDF from URL' }, { status: 500 })
  }
}
