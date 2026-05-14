import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const maxDuration = 60

/** Minimal Canvas 2D context stub for pdfjs-dist in Node (no native canvas needed) */
function buildCanvasContext(width: number, height: number, pixelBuffer: Uint8ClampedArray) {
  return {
    canvas: { width, height },
    save: () => {}, restore: () => {}, translate: () => {}, scale: () => {},
    rotate: () => {}, transform: () => {}, setTransform: () => {}, resetTransform: () => {},
    beginPath: () => {}, closePath: () => {}, moveTo: () => {}, lineTo: () => {},
    bezierCurveTo: () => {}, rect: () => {}, arc: () => {}, fill: () => {},
    stroke: () => {}, clip: () => {}, strokeRect: () => {}, clearRect: () => {},
    fillText: () => {}, strokeText: () => {},
    measureText: () => ({ width: 0 }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    createPattern: () => null,
    drawImage: () => {},
    fillRect: (x: number, y: number, w: number, h: number) => {
      for (let row = Math.max(0, Math.floor(y)); row < Math.min(height, Math.ceil(y + h)); row++) {
        for (let col = Math.max(0, Math.floor(x)); col < Math.min(width, Math.ceil(x + w)); col++) {
          const idx = (row * width + col) * 4
          pixelBuffer[idx] = 255; pixelBuffer[idx+1] = 255
          pixelBuffer[idx+2] = 255; pixelBuffer[idx+3] = 255
        }
      }
    },
    getImageData: (x: number, y: number, w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4).fill(255), width: w, height: h,
    }),
    putImageData: (imageData: { data: Uint8ClampedArray; width: number; height: number }, x: number, y: number) => {
      const { data: src, width: sw, height: sh } = imageData
      for (let row = 0; row < sh; row++) {
        for (let col = 0; col < sw; col++) {
          const si = (row * sw + col) * 4
          const dr = Math.floor(y) + row, dc = Math.floor(x) + col
          if (dr >= 0 && dr < height && dc >= 0 && dc < width) {
            const di = (dr * width + dc) * 4
            pixelBuffer[di] = src[si]; pixelBuffer[di+1] = src[si+1]
            pixelBuffer[di+2] = src[si+2]; pixelBuffer[di+3] = src[si+3]
          }
        }
      }
    },
    createImageData: (w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4).fill(255), width: w, height: h,
    }),
    setLineDash: () => {}, getLineDash: () => [], isPointInPath: () => false,
    get fillStyle() { return '#fff' }, set fillStyle(_: string) {},
    get strokeStyle() { return '#000' }, set strokeStyle(_: string) {},
    get lineWidth() { return 1 }, set lineWidth(_: number) {},
    get lineCap() { return 'butt' }, set lineCap(_: string) {},
    get lineJoin() { return 'miter' }, set lineJoin(_: string) {},
    get miterLimit() { return 10 }, set miterLimit(_: number) {},
    get globalAlpha() { return 1 }, set globalAlpha(_: number) {},
    get globalCompositeOperation() { return 'source-over' }, set globalCompositeOperation(_: string) {},
    get font() { return '10px sans-serif' }, set font(_: string) {},
    get textAlign() { return 'start' }, set textAlign(_: string) {},
    get textBaseline() { return 'alphabetic' }, set textBaseline(_: string) {},
    get shadowBlur() { return 0 }, set shadowBlur(_: number) {},
    get shadowColor() { return 'transparent' }, set shadowColor(_: string) {},
    get shadowOffsetX() { return 0 }, set shadowOffsetX(_: number) {},
    get shadowOffsetY() { return 0 }, set shadowOffsetY(_: number) {},
    get imageSmoothingEnabled() { return true }, set imageSmoothingEnabled(_: boolean) {},
  }
}

export async function POST(request: NextRequest) {
  try {
    const bucket = process.env.MATERIALS_S3_BUCKET
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
    const region = process.env.AWS_REGION || 'ap-south-1'

    if (!bucket || bucket === 'your-private-or-public-materials-bucket') {
      return NextResponse.json({ error: 'File storage is not configured.' }, { status: 503 })
    }
    if (!accessKeyId || !secretAccessKey) {
      return NextResponse.json({ error: 'AWS credentials are not configured.' }, { status: 503 })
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

    const maxSize = 50 * 1024 * 1024 // 50MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File too large. Maximum size is 50MB.' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const safeName = String(file.name).replace(/[^a-z0-9_.-]/gi, '-').toLowerCase()
    const folder = contentType.startsWith('image/') ? 'thumbnails' : 'materials'
    const key = `${folder}/${Date.now()}-${safeName}`

    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
    const s3 = new S3Client({
      region,
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })

    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }))

    const fileUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`

    // Generate thumbnail directly from the buffer we already have
    let thumbnailUrl: string | null = null
    if (contentType === 'application/pdf') {
      try {
        // pdfjs-dist v4 ships only ESM (.mjs) — use dynamic import
        const pdfjsLib = await import('pdfjs-dist/build/pdf.mjs')
        // Disable worker in Node environment
        ;(pdfjsLib as any).GlobalWorkerOptions.workerSrc = ''

        const loadingTask = (pdfjsLib as any).getDocument({
          data: new Uint8Array(buffer),
          useWorkerFetch: false,
          isEvalSupported: false,
          useSystemFonts: true,
          disableFontFace: true,
        })

        const pdfDoc = await loadingTask.promise
        const page = await pdfDoc.getPage(1)
        const scale = 1.5
        const viewport = page.getViewport({ scale })
        const width = Math.floor(viewport.width)
        const height = Math.floor(viewport.height)
        const pixelBuffer = new Uint8ClampedArray(width * height * 4).fill(255)
        const canvasContext = buildCanvasContext(width, height, pixelBuffer)
        await page.render({ canvasContext, viewport }).promise

        const sharp = require('sharp')
        const jpegBuffer: Buffer = await sharp(Buffer.from(pixelBuffer.buffer), {
          raw: { width, height, channels: 4 },
        }).jpeg({ quality: 85 }).toBuffer()

        const thumbKey = `thumbnails/${Date.now()}-thumb.jpg`
        await s3.send(new PutObjectCommand({
          Bucket: bucket,
          Key: thumbKey,
          Body: jpegBuffer,
          ContentType: 'image/jpeg',
        }))
        thumbnailUrl = `https://${bucket}.s3.${region}.amazonaws.com/${thumbKey}`
      } catch (thumbErr) {
        console.error('Thumbnail generation failed (non-fatal):', thumbErr)
      }
    }

    return NextResponse.json({ fileUrl, thumbnailUrl })
  } catch (error) {
    console.error('Direct upload failed:', error)
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 })
  }
}
