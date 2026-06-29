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

    const analyticsUrl = new URL('/api/analytics/visit', window.location.origin).href

    if (navigator.sendBeacon) {
      navigator.sendBeacon(analyticsUrl, new Blob([payload], { type: 'application/json' }))
      return
    }

    void fetch(analyticsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch((error) => {
      console.error('Analytics beacon failed:', error)
    })
  }, [pathname])

  return null
}
