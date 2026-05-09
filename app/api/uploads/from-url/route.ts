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

    const headRes = await fetch(sourceUrl, {
      method: 'HEAD',
      headers: { 'User-Agent': 'Mozilla/5.0' },
    }).catch(() => null)

    const contentTypeHead = headRes?.headers.get('content-type') || ''
    const isPdfByHead = contentTypeHead.includes('pdf') || /\.pdf($|\?)/i.test(sourceUrl)

    if (!isPdfByHead && headRes?.ok) {
      return NextResponse.json({ error: 'This link does not appear to be a PDF file.' }, { status: 400 })
    }

    const response = await fetch(sourceUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    })

    if (!response.ok) {
      return NextResponse.json({ error: `Could not fetch URL (${response.status})` }, { status: 502 })
    }

    const contentType = response.headers.get('content-type') || 'application/octet-stream'
    const isPdf = contentType.includes('pdf') || /\.pdf($|\?)/i.test(sourceUrl)

    if (!isPdf) {
      return NextResponse.json({ error: 'URL does not appear to be a PDF file.' }, { status: 400 })
    }

    const buffer = await response.arrayBuffer()
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
    const region = process.env.AWS_REGION || 'ap-south-1'
    const s3 = new S3Client({ region })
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
