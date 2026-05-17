import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const APEX_HOST = 'ignoustudyguide.com'
const WWW_HOST = 'www.ignoustudyguide.com'

export function proxy(request: NextRequest) {
  const hostHeader = request.headers.get('host') || ''
  const [hostname, port] = hostHeader.split(':')

  if (hostname !== APEX_HOST) {
    return NextResponse.next()
  }

  const url = request.nextUrl.clone()
  url.hostname = WWW_HOST
  if (port) {
    url.port = port
  }

  return NextResponse.redirect(url, 308)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
