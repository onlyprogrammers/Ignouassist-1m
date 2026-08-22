export type S3StorageConfig = {
  bucket: string
  region: string
  accessKeyId: string
  secretAccessKey: string
}

export function getS3StorageConfig(): S3StorageConfig | null {
  const bucket = process.env.MATERIALS_S3_BUCKET
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
  const region = process.env.AWS_REGION || 'ap-south-1'

  if (!bucket || bucket === 'your-private-or-public-materials-bucket') return null
  if (!accessKeyId || !secretAccessKey) return null

  return { bucket, region, accessKeyId, secretAccessKey }
}

export function publicS3Url(config: S3StorageConfig, key: string) {
  return `https://${config.bucket}.s3.${config.region}.amazonaws.com/${key}`
}

type ImgbbUploadResponse = {
  success?: boolean
  data?: {
    display_url?: string
    url?: string
    image?: { url?: string }
    medium?: { url?: string }
    thumb?: { url?: string }
  }
  error?: { message?: string }
}

function describeS3Error(error: unknown): string {
  if (!(error instanceof Error)) {
    return 'Unknown S3 error'
  }

  const awsError = error as Error & {
    Code?: string
    $metadata?: { httpStatusCode?: number; requestId?: string }
  }
  const code = awsError.Code || error.name || 'S3Error'
  const status = awsError.$metadata?.httpStatusCode
  const requestId = awsError.$metadata?.requestId

  return [
    `${code}: ${error.message}`,
    status ? `status=${status}` : '',
    requestId ? `requestId=${requestId}` : '',
  ].filter(Boolean).join(' ')
}

function getImgbbApiKey() {
  return process.env.IMGBB_API_KEY?.trim() || ''
}

export async function uploadBufferToImgbb(
  body: Buffer,
  name?: string,
): Promise<string | null> {
  const apiKey = getImgbbApiKey()
  if (!apiKey) return null

  const formData = new FormData()
  formData.append('image', body.toString('base64'))
  if (name) formData.append('name', name)

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    body: formData,
  })
  const payload = await response.json().catch(() => null) as ImgbbUploadResponse | null

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.error?.message || `Imgbb upload failed with HTTP ${response.status}`)
  }

  return (
    payload.data?.display_url ||
    payload.data?.url ||
    payload.data?.image?.url ||
    payload.data?.medium?.url ||
    payload.data?.thumb?.url ||
    null
  )
}

export async function uploadBufferToS3(
  config: S3StorageConfig,
  key: string,
  body: Buffer,
  contentType: string,
) {
  const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3')
  const s3 = new S3Client({
    region: config.region,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  })

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        ACL: 'public-read',
      }),
    )
  } catch (error) {
    throw new Error(`S3 upload failed: ${describeS3Error(error)}`)
  }

  return publicS3Url(config, key)
}

export async function uploadJpegThumbnail(jpegBuffer: Buffer): Promise<string | null> {
  const config = getS3StorageConfig()
  const key = `thumbnails/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`

  if (config) {
    try {
      return await uploadBufferToS3(config, key, jpegBuffer, 'image/jpeg')
    } catch (error) {
      console.error(`JPEG thumbnail S3 upload failed: ${describeS3Error(error)}`)
    }
  }

  try {
    return await uploadBufferToImgbb(jpegBuffer, key.replace(/^thumbnails\//, '').replace(/\.jpg$/, ''))
  } catch (error) {
    console.error(`JPEG thumbnail Imgbb upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }

  return null
}

export async function uploadPdfThumbnail(pdfBuffer: Buffer): Promise<string | null> {
  try {
    const { renderPdfFirstPageJpeg } = await import('@/lib/pdf-thumbnail')
    const jpegBuffer = await renderPdfFirstPageJpeg(pdfBuffer)
    return uploadJpegThumbnail(jpegBuffer)
  } catch (error) {
    console.error(`PDF thumbnail upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    return null
  }
}

export async function uploadBufferToPdfRest(body: Buffer, filename?: string): Promise<string | null> {
  const apiKey = process.env.PDFREST_API_KEY || 'ef936796-1013-4cb0-80b2-f7a5bae2538a'
  const url = process.env.PDFREST_UPLOAD_URL || 'https://api.pdfrest.com/upload'

  try {
    const formData = new FormData()
    const name = filename || `upload-${Date.now()}.bin`
    // Node 18+ supports Blob; FormData will accept a Blob or Buffer via Blob
    const blob = new Blob([new Uint8Array(body)])
    formData.append('file', blob, name)

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Api-Key': apiKey,
      },
      body: formData as any,
    })

    const payload = await res.json().catch(() => null)
    if (!res.ok) {
      console.error('PdfRest upload failed', { status: res.status, payload })
      return null
    }

    // Try common response shapes
    if (payload && typeof payload === 'object') {
      if (payload.url) return String(payload.url)
      if (payload.fileUrl) return String(payload.fileUrl)
      if (payload.result && payload.result.url) return String(payload.result.url)
      // Fallback: return JSON string
      return JSON.stringify(payload)
    }

    return null
  } catch (error) {
    console.error('PdfRest upload error:', error)
    return null
  }
}
