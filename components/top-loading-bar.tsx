'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

export function TopLoadingBar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [active, setActive] = useState(false)
  const [progress, setProgress] = useState(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []

    setActive(true)
    setProgress(15)

    timers.current.push(setTimeout(() => setProgress(40), 100))
    timers.current.push(setTimeout(() => setProgress(65), 300))
    timers.current.push(setTimeout(() => setProgress(85), 600))
    timers.current.push(setTimeout(() => setProgress(100), 900))
    timers.current.push(setTimeout(() => setActive(false), 1100))
    timers.current.push(setTimeout(() => setProgress(0), 1300))

    return () => timers.current.forEach(clearTimeout)
  }, [pathname, searchParams])

  if (!active && progress === 0) return null

  return (
    <div
      className="fixed top-0 left-0 z-[9999] h-[3px] bg-blue-600 shadow-sm shadow-blue-400"
      style={{
        width: `${progress}%`,
        transition: progress === 0 ? 'none' : 'width 0.3s ease, opacity 0.2s ease',
        opacity: active ? 1 : 0,
      }}
    />
  )
}
