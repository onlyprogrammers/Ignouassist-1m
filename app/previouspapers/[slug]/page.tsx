'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface SlugPageProps {
  params: {
    slug: string
  }
}

export default function DownloadSlugPage({ params }: SlugPageProps) {
  const [message, setMessage] = useState('Redirecting to download...')
  const router = useRouter()

  useEffect(() => {
    const slug = params.slug
    const storageKey = `previouspapers-link-${slug}`
    const savedLink = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null

    const redirectTo = (url: string) => {
      try {
        new URL(url)
        window.location.href = url
      } catch {
        setMessage('Invalid download URL saved in localStorage.')
      }
    }

    if (savedLink) {
      redirectTo(savedLink)
      return
    }

    // Fallback for legacy encoded links if any
    try {
      const decoded = atob(slug)
      redirectTo(decoded)
      return
    } catch {
      setMessage('Download link not found. Please return and try again.')
    }
  }, [params.slug])

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4 py-10">
      <div className="max-w-xl rounded-lg border border-gray-700 bg-gray-900/95 p-8 text-center shadow-2xl shadow-black/40">
        <h1 className="text-2xl font-semibold mb-4">Preparing your download</h1>
        <p className="text-sm text-gray-300 leading-relaxed">{message}</p>
        <button
          onClick={() => router.back()}
          className="mt-6 rounded-md border border-gray-600 bg-gray-800 px-4 py-2 text-sm text-white transition hover:bg-gray-700"
        >
          Go back
        </button>
      </div>
    </div>
  )
}
