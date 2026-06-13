import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const ALLOWED_ORIGINS = [
  'webservices.ignou.ac.in',
  'ignou.ac.in',
  'egyankosh.ac.in',
  'openlib.ignou.ac.in',
]

function isAllowedOrigin(urlString: string): boolean {
  try {
    const { hostname } = new URL(urlString)
    return ALLOWED_ORIGINS.some((origin) => hostname === origin || hostname.endsWith(`.${origin}`))
  } catch {
    return false
  }
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
  }

  let decodedUrl: string
  try {
    decodedUrl = decodeURIComponent(url)
  } catch {
    return NextResponse.json({ error: 'Invalid url encoding' }, { status: 400 })
  }

  if (!isAllowedOrigin(decodedUrl)) {
    return NextResponse.json(
      { error: 'URL not from an allowed IGNOU domain' },
      { status: 403 }
    )
  }

  try {
    const upstream = await fetch(decodedUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Referer: 'https://webservices.ignou.ac.in/',
        Accept: 'application/pdf,*/*',
      },
      // 30-second timeout
      signal: AbortSignal.timeout(30_000),
    })

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `Upstream responded with ${upstream.status}` },
        { status: 502 }
      )
    }

    const contentType = upstream.headers.get('content-type') ?? 'application/pdf'
    const contentLength = upstream.headers.get('content-length')

    const headers = new Headers({
      'Content-Type': contentType,
      'Content-Disposition': 'inline',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
      'Access-Control-Allow-Origin': '*',
    })

    if (contentLength) {
      headers.set('Content-Length', contentLength)
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[pdf-proxy] fetch error:', message)
    return NextResponse.json({ error: 'Failed to fetch PDF' }, { status: 502 })
  }
}
