'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

type GoogleAuthButtonProps = {
  returnTo?: string
}

export function GoogleAuthButton({ returnTo }: GoogleAuthButtonProps) {
  const [configured, setConfigured] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    fetch('/api/auth/google/status')
      .then((res) => res.json())
      .then((data: { configured?: boolean }) => {
        if (active) setConfigured(Boolean(data.configured))
      })
      .catch(() => {
        if (active) setConfigured(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (configured === null) {
    return (
      <Button type="button" variant="outline" className="w-full" disabled>
        Continue with Google
      </Button>
    )
  }

  if (!configured) {
    return (
      <div className="space-y-1">
        <Button type="button" variant="outline" className="w-full" disabled>
          Continue with Google
        </Button>
        <p className="text-center text-xs text-gray-500">
          Google sign-in needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment.
        </p>
      </div>
    )
  }

  const href = returnTo
    ? `/api/auth/google/start?returnTo=${encodeURIComponent(returnTo)}`
    : '/api/auth/google/start'

  return (
    <Button asChild variant="outline" className="w-full">
      <a href={href}>Continue with Google</a>
    </Button>
  )
}
