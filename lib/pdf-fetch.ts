const DEFAULT_MAX_BYTES = 25 * 1024 * 1024

const IGNOU_HOSTS = [
  'ignou.ac.in',
  'webservices.ignou.ac.in',
  'egyankosh.ac.in',
  'openlib.ignou.ac.in',
]

function isIgnouPdfUrl(url: string) {
  try {
    const { hostname } = new URL(url)
    return IGNOU_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))
  } catch {
    return false
  }
}

function pdfFetchHeaders(url: string): HeadersInit {
  const headers: Record<string, string> = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    Accept: 'application/pdf,application/octet-stream,*/*',
  }

  if (isIgnouPdfUrl(url)) {
    headers.Referer = 'https://webservices.ignou.ac.in/'
  }

  return headers
}

export type FetchPdfResult =
  | { ok: true; buffer: Buffer }
  | { ok: false; error: string }

export async function fetchPdfBuffer(
  url: string,
  options?: { timeoutMs?: number; maxBytes?: number },
): Promise<FetchPdfResult> {
  const timeoutMs = options?.timeoutMs ?? 30000
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_BYTES

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: pdfFetchHeaders(url),
      })

      if (!response.ok && response.status !== 206) {
        return { ok: false, error: `HTTP ${response.status} fetching PDF` }
      }

      const rawBuffer = Buffer.from(await response.arrayBuffer())
      const hasPdfHeader = rawBuffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))

      if (!hasPdfHeader) {
        return { ok: false, error: 'No %PDF- header found in first 1024 bytes' }
      }

      if (rawBuffer.length > maxBytes) {
        return {
          ok: false,
          error: `PDF too large (${(rawBuffer.length / 1024 / 1024).toFixed(1)} MB)`,
        }
      }

      return { ok: true, buffer: rawBuffer }
    } finally {
      clearTimeout(timer)
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Network error downloading PDF'
    return { ok: false, error: message }
  }
}

export function isLikelyPdfUrl(url: string) {
  return /\.pdf($|[?#])/i.test(url) || url.includes('/viewFile/')
}
