import path from 'path'
import { createRequire } from 'module'
import { pathToFileURL } from 'url'
import sharp from 'sharp'

const require = createRequire(import.meta.url)

const WORKER_MODULE_CANDIDATES = [
  'pdfjs-dist/build/pdf.worker.min.mjs',
  'pdfjs-dist/build/pdf.worker.mjs',
]

/**
 * Resolve one or more pdf.js worker URLs.
 *
 * The worker MUST be supplied as a URL string for pdfjs 4.x. In Next.js app routes,
 * a file:// URL is the most reliable fallback because it avoids the app-route module
 * resolution edge cases that can occur with bare relative paths.
 */
function getPdfjsWorkerUrls(): string[] {
  const configuredWorkerSrc = process.env.PDFJS_WORKER_SRC?.trim()
  const urls = [configuredWorkerSrc].filter(Boolean) as string[]

  for (const moduleName of WORKER_MODULE_CANDIDATES) {
    try {
      const resolvedWorkerPath = require.resolve(moduleName) as string
      urls.push(pathToFileURL(resolvedWorkerPath).href)
    } catch {
      // Ignore unsupported candidates and fall back to the next one.
    }
  }

  return [...new Set(urls)]
}

const WORKER_URLS = getPdfjsWorkerUrls()

async function registerPdfjsWorkerHandler(pdfjsLib: { GlobalWorkerOptions?: { workerSrc?: string } }): Promise<string | null> {
  if ((globalThis as typeof globalThis & { pdfjsWorker?: { WorkerMessageHandler?: unknown } }).pdfjsWorker?.WorkerMessageHandler) {
    return null
  }

  for (const moduleName of WORKER_MODULE_CANDIDATES) {
    try {
      const pdfWorkerModule = await import(moduleName)
      const workerMessageHandler = (pdfWorkerModule as { WorkerMessageHandler?: unknown }).WorkerMessageHandler
      if (workerMessageHandler) {
        ;(globalThis as typeof globalThis & { pdfjsWorker?: { WorkerMessageHandler?: unknown } }).pdfjsWorker = {
          WorkerMessageHandler: workerMessageHandler,
        }

        const matchingWorkerUrl = WORKER_URLS.find((workerUrl) => workerUrl.includes(path.basename(moduleName)))
        if (matchingWorkerUrl && pdfjsLib.GlobalWorkerOptions) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = matchingWorkerUrl
        }

        return matchingWorkerUrl ?? null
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
  class NapiCanvasFactory {
    create(width: number, height: number) {
      if (width <= 0 || height <= 0) {
        throw new Error('Invalid canvas size')
      }

      const canvas = createCanvas(width, height)
      const context = canvas.getContext('2d')
      if (!context) {
        throw new Error('Could not create canvas 2D context')
      }

      return { canvas, context }
    }

    reset(canvasAndContext: ReturnType<NapiCanvasFactory['create']>, width: number, height: number) {
      if (width <= 0 || height <= 0) {
        throw new Error('Invalid canvas size')
      }

      canvasAndContext.canvas.width = width
      canvasAndContext.canvas.height = height
    }

    destroy(canvasAndContext: ReturnType<NapiCanvasFactory['create']>) {
      canvasAndContext.canvas.width = 0
      canvasAndContext.canvas.height = 0
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfjsLib: any = await import('pdfjs-dist/build/pdf.mjs')

  const registeredWorkerSrc = await registerPdfjsWorkerHandler(pdfjsLib)
  if (registeredWorkerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = registeredWorkerSrc
  }

  let lastError: unknown
  for (const workerSrc of WORKER_URLS) {
    // MUST be set before getDocument - pdfjs 4.x throws if this is empty
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc

    try {
      const loadingTask = pdfjsLib.getDocument({
        canvasFactory: new NapiCanvasFactory(),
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
