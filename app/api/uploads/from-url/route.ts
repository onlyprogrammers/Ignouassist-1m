import { NextRequest, NextResponse } from 'next/server'
import { uploadPdfThumbnail } from '@/lib/s3-storage'
import { requireUser } from '@/lib/access-control'

export const runtime = 'nodejs'
export const maxDuration = 30
const MAX_PDF_BYTES = 50 * 1024 * 1024

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false

    const hostname = url.hostname.toLowerCase()
    const isPrivateIpv4 = /^(127|10|0)\./.test(hostname)
      || /^169\.254\./.test(hostname)
      || /^192\.168\./.test(hostname)
      || /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
    return hostname !== 'localhost'
      && !hostname.endsWith('.localhost')
      && !hostname.endsWith('.local')
      && !isPrivateIpv4
  } catch {
    return false
  }
}

async function readPdfBuffer(response: Response) {
  const declaredLength = Number(response.headers.get('content-length') || 0)
  if (declaredLength > MAX_PDF_BYTES) return null

  const buffer = Buffer.from(await response.arrayBuffer())
  return buffer.length <= MAX_PDF_BYTES ? buffer : null
}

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

/**
 * Google Drive's /uc?export=download endpoint returns an HTML virus-scan
 * confirmation page for files > ~25 MB. We detect that and extract the
 * real download URL from the confirmation form.
 */
async function fetchGoogleDrivePdf(driveId: string): Promise<Buffer | null> {
  const baseUrl = `https://drive.google.com/uc?export=download&id=${driveId}`

  // First request — may return PDF directly or a confirmation page
  const res1 = await fetch(baseUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
    redirect: 'follow',
  })

  if (!res1.ok) return null

  const contentType1 = res1.headers.get('content-type') || ''

  // Direct PDF response
  if (contentType1.includes('pdf') || contentType1.includes('octet-stream')) {
    return readPdfBuffer(res1)
  }

  // HTML confirmation page — extract confirm token and cookies
  const html = await res1.text()

  // Extract confirm token from the form action or query param
  const confirmMatch =
    html.match(/confirm=([0-9A-Za-z_-]+)/) ||
    html.match(/name="confirm"\s+value="([^"]+)"/)

  const uuidMatch = html.match(/uuid=([0-9A-Za-z_-]+)/)

  if (!confirmMatch) {
    // Try the newer /uc?export=download&confirm=t approach
    const res2 = await fetch(`${baseUrl}&confirm=t`, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Cookie: res1.headers.get('set-cookie') || '',
      },
      redirect: 'follow',
    })
    if (!res2.ok) return null
    const ct2 = res2.headers.get('content-type') || ''
    if (ct2.includes('pdf') || ct2.includes('octet-stream')) {
      return readPdfBuffer(res2)
    }
    return null
  }

  const confirmToken = confirmMatch[1]
  const uuid = uuidMatch?.[1] || ''
  const confirmUrl = uuid
    ? `https://drive.usercontent.google.com/download?id=${driveId}&export=download&confirm=${confirmToken}&uuid=${uuid}`
    : `https://drive.google.com/uc?export=download&id=${driveId}&confirm=${confirmToken}`

  const res2 = await fetch(confirmUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      Cookie: res1.headers.get('set-cookie') || '',
    },
    redirect: 'follow',
  })

  if (!res2.ok) return null
  return readPdfBuffer(res2)
}

export async function POST(request: NextRequest) {
  try {
    const access = await requireUser(request, { validate: true })
    if (access.error) return access.error
    if (!access.session || access.session.userId === 'demo-admin') {
      return NextResponse.json({ error: 'A registered student account is required.' }, { status: 403 })
    }

    const { url } = await request.json()
    const sourceUrl = String(url || '').trim()

    if (!isValidHttpUrl(sourceUrl)) {
      return NextResponse.json({ error: 'Valid URL is required' }, { status: 400 })
    }

    const bucket = process.env.MATERIALS_S3_BUCKET
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
    const region = process.env.AWS_REGION || 'ap-south-1'

    if (!bucket) {
      return NextResponse.json({ error: 'Storage is not configured' }, { status: 503 })
    }
    if (!accessKeyId || !secretAccessKey) {
      return NextResponse.json(
        { error: 'AWS credentials are not configured.' },
        { status: 503 }
      )
    }

    let pdfBuffer: Buffer | null = null

    const driveId = extractGoogleDriveId(sourceUrl)

    if (driveId) {
      // ── Google Drive ────────────────────────────────────────────────────────
      pdfBuffer = await fetchGoogleDrivePdf(driveId)
      if (!pdfBuffer) {
        return NextResponse.json({
          error: 'Could not download from Google Drive. Make sure the file is shared as "Anyone with the link" and is a PDF.',
        }, { status: 400 })
      }
    } else {
      // ── Direct URL ──────────────────────────────────────────────────────────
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
        redirect: 'follow',
      })

      if (!response.ok) {
        return NextResponse.json({ error: `Could not fetch URL (${response.status})` }, { status: 502 })
      }

      const contentType = response.headers.get('content-type') || ''
      if (!contentType.includes('pdf') && !/\.pdf($|\?)/i.test(sourceUrl)) {
        return NextResponse.json({ error: 'URL does not appear to be a PDF file.' }, { status: 400 })
      }

      pdfBuffer = await readPdfBuffer(response)
    }

    // ── Upload to S3 ──────────────────────────────────────────────────────────
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
    const s3 = new S3Client({
      region,
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })
    const key = `materials/${access.session.userId}/${Date.now()}-imported.pdf`

    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: pdfBuffer,
      ContentType: 'application/pdf',
    }))

    const fileUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`
    const thumbnailUrl = await uploadPdfThumbnail(pdfBuffer)

    return NextResponse.json({ fileUrl, thumbnailUrl })
  } catch (error) {
    console.error('from-url upload failed:', error)
    return NextResponse.json({ error: 'Failed to upload PDF from URL' }, { status: 500 })
  }
}
