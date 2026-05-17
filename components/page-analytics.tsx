'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

function getPageGroup(pathname: string) {
  const first = pathname.split('/').filter(Boolean)[0]
  return first || 'home'
}

export function PageAnalytics() {
  const pathname = usePathname()

  useEffect(() => {
    if (!pathname || pathname.startsWith('/api') || pathname.startsWith('/admin')) return

    const payload = JSON.stringify({
      path: pathname,
      pageGroup: getPageGroup(pathname),
      referrer: document.referrer || null,
    })

    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/analytics/visit', new Blob([payload], { type: 'application/json' }))
      return
    }

    void fetch('/api/analytics/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    })
  }, [pathname])

  return null
}
