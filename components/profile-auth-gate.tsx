'use client'

import { ReactNode, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/components/auth-provider'

export function ProfileAuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/signin?returnTo=${encodeURIComponent(pathname || '/profile')}`)
    }
  }, [loading, pathname, router, user])

  if (loading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-gray-600">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-blue-600" />
        Loading your account...
      </div>
    )
  }

  return <>{children}</>
}
