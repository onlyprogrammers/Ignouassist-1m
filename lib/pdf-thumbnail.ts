import sharp from 'sharp'

export async function renderPdfFirstPageJpeg(
  pdfBuffer: Buffer,
  options?: { maxWidth?: number; quality?: number },
): Promise<Buffer> {
  const { createCanvas } = await import('@napi-rs/canvas')
  const pdfjsLib = await import('pdfjs-dist/build/pdf.mjs')
  ;(pdfjsLib as { GlobalWorkerOptions: { workerSrc: string } }).GlobalWorkerOptions.workerSrc = ''

  const pdfDoc = await pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true,
    disableFontFace: true,
  }).promise

  const page = await pdfDoc.getPage(1)
  const baseViewport = page.getViewport({ scale: 1 })
  const maxWidth = options?.maxWidth ?? 640
  const scale = baseViewport.width > maxWidth ? maxWidth / baseViewport.width : 1.5
  const viewport = page.getViewport({ scale })

  const width = Math.ceil(viewport.width)
  const height = Math.ceil(viewport.height)
  const canvas = createCanvas(width, height)
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Could not create canvas context for PDF thumbnail')
  }

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  await page.render({ canvasContext: context as never, viewport }).promise

  const pngBuffer = canvas.toBuffer('image/png')
  return sharp(pngBuffer)
    .jpeg({ quality: options?.quality ?? 85 })
    .toBuffer()
}
