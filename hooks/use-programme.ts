'use client'

import { useState, useEffect } from 'react'

const STORAGE_KEY = 'userProgramme'

export function useProgramme() {
  const [programme, setProgrammeState] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      setProgrammeState(stored)
    } catch {
      // ignore SSR / privacy errors
    }
    setReady(true)
  }, [])

  function setProgramme(value: string | null) {
    try {
      if (value) {
        localStorage.setItem(STORAGE_KEY, value)
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // ignore
    }
    setProgrammeState(value)
  }

  return { programme, setProgramme, ready }
}
