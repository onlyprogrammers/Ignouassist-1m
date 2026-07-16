"use client"

import { useEffect, useState } from "react"
import { Download, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

type DownloadItem = {
  id: string
  title: string
  fileUrl: string
}

export function PaymentDownloads({ sessionId }: { sessionId?: string }) {
  const [downloads, setDownloads] = useState<DownloadItem[]>([])
  const [loading, setLoading] = useState(Boolean(sessionId))
  const [error, setError] = useState("")

  useEffect(() => {
    const resolveSessionId = async () => {
      const url = typeof window !== 'undefined' ? window.location.href : ''
      const params = new URL(url).searchParams
      const fallbackSessionId = params.get('razorpay_payment_link_id') || params.get('session_id') || params.get('payment_link_id') || ''
      const effectiveSessionId = sessionId || fallbackSessionId

      if (!effectiveSessionId) return

      setLoading(true)
      setError("")

      fetch(`/api/payments/session?session_id=${encodeURIComponent(effectiveSessionId)}`)
        .then((response) => response.json().then((data) => ({ response, data })))
        .then(({ response, data }) => {
          if (!response.ok) {
            setError(data.error || "Payment could not be verified")
            return
          }
          setDownloads(data.downloads || [])
        })
        .catch(() => setError("Payment could not be verified"))
        .finally(() => setLoading(false))
    }

    resolveSessionId()
  }, [sessionId])

  if (!sessionId) return null

  if (loading) {
    return (
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
        <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
        Confirming payment...
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800">
        {error}
      </div>
    )
  }

  if (downloads.length === 0) return null

  return (
    <div className="rounded-lg border border-green-200 bg-green-50 p-4">
      <p className="mb-3 text-sm font-medium text-green-800">Payment confirmed. Download your material:</p>
      <div className="space-y-2">
        {downloads.map((item) => (
          <Button key={item.id} asChild className="h-auto min-h-11 w-full justify-start whitespace-normal bg-green-600 text-left hover:bg-green-700">
            <a href={item.fileUrl} download>
              <Download className="h-4 w-4" />
              {item.title}
            </a>
          </Button>
        ))}
      </div>
    </div>
  )
}
