"use client"

import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useSearchParams } from 'next/navigation'

export default function AISolutionPage() {
  const params = useSearchParams()
  const id = params.get('id')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [content, setContent] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    setError(null)
    setContent(null)
    fetch('/api/ai/study', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ materialId: id }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error)
        else setContent(data.result?.content || JSON.stringify(data.result))
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false))
  }, [id])

  if (!id) return <div className="p-6">Missing material id</div>

  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-xl font-bold mb-4">AI Solution</h1>
      {loading && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" /> Generating solution…
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}
      {content && (
        <div className="prose max-w-none mt-4" dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br/>') }} />
      )}
      {!loading && !content && !error && (
        <div className="text-sm text-gray-500">No result yet.</div>
      )}
    </main>
  )
}
