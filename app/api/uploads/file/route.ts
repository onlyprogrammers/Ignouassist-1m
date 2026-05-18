import { NextRequest, NextResponse } from 'next/server'
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { getS3StorageConfig } from '@/lib/s3-storage'

export const runtime = 'nodejs'
export const maxDuration = 30

const ALLOWED_PREFIXES = ['thumbnails/']

function isSafeThumbnailKey(key: string) {
  return ALLOWED_PREFIXES.some((prefix) => key.startsWith(prefix)) && !key.includes('..')
}

function contentTypeForKey(key: string) {
  const lower = key.toLowerCase()
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.gif')) return 'image/gif'
  return 'image/jpeg'
}

async function streamToBuffer(body: unknown): Promise<Buffer> {
  if (!body) return Buffer.alloc(0)
  if (body instanceof Uint8Array) return Buffer.from(body)
  if (typeof (body as { transformToByteArray?: unknown }).transformToByteArray === 'function') {
    const bytes = await (body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray()
    return Buffer.from(bytes)
  }

  const chunks: Buffer[] = []
  for await (const chunk of body as AsyncIterable<Uint8Array>) {
    chunks.push(Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}

export async function GET(request: NextRequest) {
  try {
    const key = request.nextUrl.searchParams.get('key') || ''
    if (!isSafeThumbnailKey(key)) {
      return NextResponse.json({ error: 'Invalid thumbnail key' }, { status: 400 })
    }

    const config = getS3StorageConfig()
    if (!config) {
      return NextResponse.json({ error: 'Storage not configured' }, { status: 503 })
    }

    const s3 = new S3Client({
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
        ...(config.sessionToken ? { sessionToken: config.sessionToken } : {}),
      },
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })

    const object = await s3.send(new GetObjectCommand({ Bucket: config.bucket, Key: key }))
    const body = await streamToBuffer(object.Body)

    return new NextResponse(new Uint8Array(body), {
      headers: {
        'Content-Type': object.ContentType || contentTypeForKey(key),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('Thumbnail fetch failed:', error)
    return NextResponse.json({ error: 'Thumbnail not found' }, { status: 404 })
  }
}
