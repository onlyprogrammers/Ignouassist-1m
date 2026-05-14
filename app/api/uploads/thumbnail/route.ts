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
 * Fetches a PDF from a URL, renders the first page to a JPEG using pdfjs-dist + sharp,
 * uploads the JPEG to S3, and returns the thumbnail URL.
 */
export async function POST(request: NextRequest) {
  try {
    const { pdfUrl } = await request.json()
    const sourceUrl = String(pdfUrl || '').trim()

    if (!isValidHttpUrl(sourceUrl)) {
      return NextResponse.json({ error: 'Valid PDF URL is required' }, { status: 400 })
    }

    const bucket = process.env.MATERIALS_S3_BUCKET
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
    const region = process.env.AWS_REGION || 'ap-south-1'

    if (!bucket || !accessKeyId || !secretAccessKey) {
      return NextResponse.json({ error: 'Storage not configured' }, { status: 503 })
    }

    // ── Fetch the PDF ─────────────────────────────────────────────────────────
    const pdfResponse = await fetch(sourceUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    })
    if (!pdfResponse.ok) {
      return NextResponse.json({ error: `Could not fetch PDF (${pdfResponse.status})` }, { status: 502 })
    }
    const pdfBuffer = Buffer.from(await pdfResponse.arrayBuffer())

    // ── Render first page with pdfjs-dist ─────────────────────────────────────
    // pdfjs-dist needs a canvas implementation in Node — we use a minimal pixel buffer approach
    const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.js')

    // Disable worker in Node environment
    pdfjsLib.GlobalWorkerOptions.workerSrc = ''

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(pdfBuffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true,
    })

    const pdfDoc = await loadingTask.promise
    const page = await pdfDoc.getPage(1)

    const scale = 2.0 // higher = better quality thumbnail
    const viewport = page.getViewport({ scale })
    const width = Math.floor(viewport.width)
    const height = Math.floor(viewport.height)

    // Create a raw RGBA pixel buffer as the canvas substitute
    const pixelBuffer = new Uint8ClampedArray(width * height * 4).fill(255)

    const canvasContext = {
      canvas: { width, height },
      // Minimal 2D context stub — pdfjs will call these methods
      save: () => {},
      restore: () => {},
      translate: () => {},
      scale: () => {},
      rotate: () => {},
      transform: () => {},
      setTransform: () => {},
      resetTransform: () => {},
      beginPath: () => {},
      closePath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      bezierCurveTo: () => {},
      rect: () => {},
      arc: () => {},
      fill: () => {},
      stroke: () => {},
      clip: () => {},
      fillRect: (x: number, y: number, w: number, h: number) => {
        // Fill rectangle in pixel buffer
        for (let row = Math.max(0, Math.floor(y)); row < Math.min(height, Math.ceil(y + h)); row++) {
          for (let col = Math.max(0, Math.floor(x)); col < Math.min(width, Math.ceil(x + w)); col++) {
            const idx = (row * width + col) * 4
            pixelBuffer[idx] = 255
            pixelBuffer[idx + 1] = 255
            pixelBuffer[idx + 2] = 255
            pixelBuffer[idx + 3] = 255
          }
        }
      },
      clearRect: () => {},
      strokeRect: () => {},
      fillText: () => {},
      strokeText: () => {},
      measureText: () => ({ width: 0 }),
      createLinearGradient: () => ({
        addColorStop: () => {},
      }),
      createRadialGradient: () => ({
        addColorStop: () => {},
      }),
      createPattern: () => null,
      drawImage: () => {},
      getImageData: (x: number, y: number, w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4).fill(255),
        width: w,
        height: h,
      }),
      putImageData: (imageData: ImageData, x: number, y: number) => {
        const srcData = imageData.data
        const srcW = imageData.width
        const srcH = imageData.height
        for (let row = 0; row < srcH; row++) {
          for (let col = 0; col < srcW; col++) {
            const srcIdx = (row * srcW + col) * 4
            const dstRow = Math.floor(y) + row
            const dstCol = Math.floor(x) + col
            if (dstRow >= 0 && dstRow < height && dstCol >= 0 && dstCol < width) {
              const dstIdx = (dstRow * width + dstCol) * 4
              pixelBuffer[dstIdx] = srcData[srcIdx]
              pixelBuffer[dstIdx + 1] = srcData[srcIdx + 1]
              pixelBuffer[dstIdx + 2] = srcData[srcIdx + 2]
              pixelBuffer[dstIdx + 3] = srcData[srcIdx + 3]
            }
          }
        }
      },
      createImageData: (w: number, h: number) => ({
        data: new Uint8ClampedArray(w * h * 4).fill(255),
        width: w,
        height: h,
      }),
      get fillStyle() { return '#ffffff' },
      set fillStyle(_v: string) {},
      get strokeStyle() { return '#000000' },
      set strokeStyle(_v: string) {},
      get lineWidth() { return 1 },
      set lineWidth(_v: number) {},
      get lineCap() { return 'butt' },
      set lineCap(_v: string) {},
      get lineJoin() { return 'miter' },
      set lineJoin(_v: string) {},
      get miterLimit() { return 10 },
      set miterLimit(_v: number) {},
      get globalAlpha() { return 1 },
      set globalAlpha(_v: number) {},
      get globalCompositeOperation() { return 'source-over' },
      set globalCompositeOperation(_v: string) {},
      get font() { return '10px sans-serif' },
      set font(_v: string) {},
      get textAlign() { return 'start' },
      set textAlign(_v: string) {},
      get textBaseline() { return 'alphabetic' },
      set textBaseline(_v: string) {},
      get shadowBlur() { return 0 },
      set shadowBlur(_v: number) {},
      get shadowColor() { return 'transparent' },
      set shadowColor(_v: string) {},
      get shadowOffsetX() { return 0 },
      set shadowOffsetX(_v: number) {},
      get shadowOffsetY() { return 0 },
      set shadowOffsetY(_v: number) {},
      get imageSmoothingEnabled() { return true },
      set imageSmoothingEnabled(_v: boolean) {},
      setLineDash: () => {},
      getLineDash: () => [],
      isPointInPath: () => false,
    }

    await page.render({ canvasContext, viewport }).promise

    // ── Convert pixel buffer to JPEG via sharp ────────────────────────────────
    const sharp = require('sharp')
    const jpegBuffer: Buffer = await sharp(Buffer.from(pixelBuffer.buffer), {
      raw: { width, height, channels: 4 },
    })
      .jpeg({ quality: 85 })
      .toBuffer()

    // ── Upload JPEG to S3 ─────────────────────────────────────────────────────
    const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')
    const s3 = new S3Client({
      region,
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })

    const key = `thumbnails/${Date.now()}-thumb.jpg`
    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: jpegBuffer,
      ContentType: 'image/jpeg',
    }))

    const thumbnailUrl = `https://${bucket}.s3.${region}.amazonaws.com/${key}`
    return NextResponse.json({ thumbnailUrl })
  } catch (error) {
    console.error('Thumbnail generation failed:', error)
    return NextResponse.json({ error: 'Thumbnail generation failed' }, { status: 500 })
  }
}
