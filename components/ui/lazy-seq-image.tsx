"use client"

import { useEffect, useState } from 'react'

type Props = {
  src?: string | null
  alt?: string
  className?: string
  index?: number
  style?: React.CSSProperties
}

let globalTimerStarted = false

export default function LazySeqImage({ src, alt = '', className, index = 0, style }: Props) {
  const [visibleSrc, setVisibleSrc] = useState<string | null>(null)

  useEffect(() => {
    setVisibleSrc(null)
    if (!src) return

    // Start a global timer if not started — purely to stagger images
    const delay = Math.max(0, index * 120)
    const t = setTimeout(() => setVisibleSrc(src), delay)

    return () => clearTimeout(t)
  }, [src, index])

  if (!visibleSrc) {
    return (
      <div className={className} style={{ backgroundColor: '#f3f4f6', ...style }} aria-hidden>
        {/* placeholder box */}
      </div>
    )
  }

  return <img src={visibleSrc} alt={alt} className={className} style={style} />
}
