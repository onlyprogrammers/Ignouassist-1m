import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'
import sharp from 'sharp'

/**
 * Resolve one or more pdf.js worker URLs.
 *
 * The worker MUST be supplied as a URL string for pdfjs 4.x. In Next.js app routes,
 * a local file:// URL can fail during dynamic import inside the server bundle, so we
 * prefer a data: URL generated from the installed worker module and allow an override.
 */
function getPdfjsWorkerUrls(): string[] {
  const configuredWorkerSrc = process.env.PDFJS_WORKER_SRC?.trim()
  const urls = [configuredWorkerSrc].filter(Boolean) as string[]

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const resolvedWorkerPath = require.resolve('pdfjs-dist/build/pdf.worker.min.mjs') as string
    const workerSource = fs.readFileSync(resolvedWorkerPath, 'utf8')
    urls.push(`data:text/javascript;base64,${Buffer.from(workerSource).toString('base64')}`)
  } catch {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const resolvedWorkerPath = require.resolve('pdfjs-dist/build/pdf.worker.min.mjs') as string
      urls.push(pathToFileURL(resolvedWorkerPath).href)
    } catch {
      // Fallback to the package directory if the worker cannot be read directly.
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const pkgPath = require.resolve('pdfjs-dist/package.json') as string
        const workerPath = path.join(path.dirname(pkgPath), 'build', 'pdf.worker.min.mjs')
        urls.push(pathToFileURL(workerPath).href)
      } catch {
        // Ignore and let pdf.js surface a more specific error.
      }
    }
  }

  return [...new Set(urls)]
}

const WORKER_URLS = getPdfjsWorkerUrls()

async function registerPdfjsWorkerHandler(): Promise<string | null> {
  if ((globalThis as typeof globalThis & { pdfjsWorker?: { WorkerMessageHandler?: unknown } }).pdfjsWorker?.WorkerMessageHandler) {
    return null
  }

  for (const workerSrc of WORKER_URLS) {
    try {
      const pdfWorkerModule = await import(workerSrc)
      const workerMessageHandler = (pdfWorkerModule as { WorkerMessageHandler?: unknown }).WorkerMessageHandler
      if (workerMessageHandler) {
        ;(globalThis as typeof globalThis & { pdfjsWorker?: { WorkerMessageHandler?: unknown } }).pdfjsWorker = {
          WorkerMessageHandler: workerMessageHandler,
        }
        return workerSrc
      }
    } catch {
      // Keep trying the next worker source.
    }
  }

  return null
}

export async function renderPdfFirstPageJpeg(
  pdfBuffer: Buffer,
  options?: { maxWidth?: number; quality?: number },
): Promise<Buffer> {
  if (!WORKER_URLS.length) {
    throw new Error('Could not resolve pdfjs-dist worker path. Ensure pdfjs-dist is installed.')
  }

  // Dynamic imports keep these heavy native modules out of the client bundle
  const { createCanvas } = await import('@napi-rs/canvas')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfjsLib: any = await import('pdfjs-dist/build/pdf.mjs')

  const registeredWorkerSrc = await registerPdfjsWorkerHandler()
  if (registeredWorkerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = registeredWorkerSrc
  }

  let lastError: unknown
  for (const workerSrc of WORKER_URLS) {
    // MUST be set before getDocument — pdfjs 4.x throws if this is empty
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc

    try {
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(pdfBuffer),
        useWorkerFetch: false,
        isEvalSupported: false,
        useSystemFonts: true,
        disableFontFace: true,
        disableRange: true,
        disableStream: true,
        verbosity: 0,
      })

      const doc = await loadingTask.promise
      const page = await doc.getPage(1)

      const baseViewport = page.getViewport({ scale: 1 })
      const maxWidth = options?.maxWidth ?? 640
      const scale = baseViewport.width > maxWidth ? maxWidth / baseViewport.width : 1.5
      const viewport = page.getViewport({ scale })

      const width = Math.ceil(viewport.width)
      const height = Math.ceil(viewport.height)

      const canvas = createCanvas(width, height)
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Could not create canvas 2D context')

      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
      await page.render({ canvasContext: ctx as never, viewport }).promise

      const pngBuffer = canvas.toBuffer('image/png')
      return sharp(pngBuffer)
        .jpeg({ quality: options?.quality ?? 85 })
        .toBuffer()
    } catch (error) {
      lastError = error
    }
  }

  if (lastError instanceof Error) {
    throw lastError
  }

  throw new Error('Failed to render PDF thumbnail with the available pdf.js workers.')
}
