'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

export type AuthUser = {
  userId: string
  email: string
  role: string
  verified: boolean
  firstName?: string
  lastName?: string | null
  programme?: string | null
  enrollmentNumber?: string | null
  authProvider?: string
}

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  refresh: () => Promise<void>
  logout: () => Promise<void>
  setUser: (user: AuthUser | null) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const refreshRequestId = useRef(0)

  const refresh = useCallback(async () => {
    const requestId = ++refreshRequestId.current
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store', credentials: 'include' })
      const data = await res.json()
      if (requestId === refreshRequestId.current) {
        setUser(data.user ?? null)
      }
    } catch {
      if (requestId === refreshRequestId.current) {
        setUser(null)
      }
    } finally {
      if (requestId === refreshRequestId.current) {
        setLoading(false)
      }
    }
  }, [])

  const logout = useCallback(async () => {
    refreshRequestId.current += 1
    setUser(null)
    setLoading(false)
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'include',
      })
    } finally {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const value = useMemo(
    () => ({ user, loading, refresh, logout, setUser }),
    [user, loading, refresh, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
