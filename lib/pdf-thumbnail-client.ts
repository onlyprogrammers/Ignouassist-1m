/** Browser-only: render first PDF page to a JPEG File for thumbnail upload. */
export async function pdfFileToThumbnailFile(pdfFile: File): Promise<File> {
  const pdfjs = await import('pdfjs-dist')
  const version = pdfjs.version || '4.4.168'
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.mjs`

  const data = new Uint8Array(await pdfFile.arrayBuffer())
  const pdfDoc = await pdfjs.getDocument({ data }).promise
  const page = await pdfDoc.getPage(1)

  const scale = 1.5
  const viewport = page.getViewport({ scale })
  const maxWidth = 640
  const renderScale = viewport.width > maxWidth ? (maxWidth / viewport.width) * scale : scale
  const fittedViewport = page.getViewport({ scale: renderScale })

  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(fittedViewport.width)
  canvas.height = Math.ceil(fittedViewport.height)
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Could not create canvas for thumbnail')
  }

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  await page.render({ canvasContext: context, viewport: fittedViewport }).promise

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Thumbnail encoding failed'))),
      'image/jpeg',
      0.85,
    )
  })

  const baseName = pdfFile.name.replace(/\.pdf$/i, '') || 'material'
  return new File([blob], `${baseName}-thumb.jpg`, { type: 'image/jpeg' })
}
