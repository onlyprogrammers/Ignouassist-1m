export type S3StorageConfig = {
  bucket: string
  region: string
  accessKeyId: string
  secretAccessKey: string
  sessionToken?: string
}

export function getS3StorageConfig(): S3StorageConfig | null {
  const bucket = process.env.MATERIALS_S3_BUCKET
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
  const region = process.env.AWS_REGION || 'ap-south-1'

  if (!bucket || bucket === 'your-private-or-public-materials-bucket') return null
  if (!accessKeyId || !secretAccessKey) return null

  return {
    bucket,
    region,
    accessKeyId,
    secretAccessKey,
    ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {}),
  }
}

export function publicS3Url(config: S3StorageConfig, key: string) {
  return `https://${config.bucket}.s3.${config.region}.amazonaws.com/${key}`
}

export function storedFileUrl(key: string) {
  return `/api/uploads/file?key=${encodeURIComponent(key)}`
}

export function thumbnailProxyUrl(source: string | null | undefined) {
  if (!source) return source ?? null

  try {
    const url = new URL(source)
    const key = url.pathname.replace(/^\/+/, '')
    if (key.startsWith('thumbnails/')) return storedFileUrl(key)
  } catch {
    // Already a relative URL or data URL.
  }

  return source
}

export async function uploadBufferToS3(
  config: S3StorageConfig,
  key: string,
  body: Buffer,
  contentType: string,
  options?: { publicUrl?: boolean },
) {
  const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3')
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

  await s3.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  )

  return options?.publicUrl === false ? storedFileUrl(key) : publicS3Url(config, key)
}

export async function uploadPdfThumbnail(pdfBuffer: Buffer): Promise<string | null> {
  const config = getS3StorageConfig()
  if (!config) return null

  try {
    const { renderPdfFirstPageJpeg } = await import('@/lib/pdf-thumbnail')
    const jpegBuffer = await renderPdfFirstPageJpeg(pdfBuffer)
    const key = `thumbnails/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`
    return await uploadBufferToS3(config, key, jpegBuffer, 'image/jpeg', { publicUrl: false })
  } catch (error) {
    console.error('PDF thumbnail upload failed:', error)
    return null
  }
}
