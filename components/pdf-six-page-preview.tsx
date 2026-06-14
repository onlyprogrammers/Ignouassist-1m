'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'

type PdfPagePreview = {
  pageNumber: number
  dataUrl: string
}

type PDFSixPagePreviewProps = {
  url: string
  title: string
}

export function PDFSixPagePreview({ url, title }: PDFSixPagePreviewProps) {
  const [pages, setPages] = useState<PdfPagePreview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function renderPreview() {
      setLoading(true)
      setError(null)

      try {
        const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs')

        ;(pdfjsLib as unknown as { GlobalWorkerOptions: { workerSrc: string } }).GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs'

        const pdf = await pdfjsLib.getDocument({
          url,
          useWorkerFetch: false,
          isEvalSupported: false,
          disableFontFace: true,
        }).promise

        const pageCount = Math.min(6, pdf.numPages || 0)
        const renderedPages: PdfPagePreview[] = []

        for (let index = 1; index <= pageCount; index += 1) {
          const page = await pdf.getPage(index)
          const viewport = page.getViewport({ scale: 1.2 })
          const canvas = document.createElement('canvas')
          canvas.width = Math.ceil(viewport.width)
          canvas.height = Math.ceil(viewport.height)
          const context = canvas.getContext('2d')

          if (!context) {
            throw new Error('Canvas context is not available for PDF rendering.')
          }

          await page.render({
            canvasContext: context as never,
            viewport,
          }).promise

          renderedPages.push({
            pageNumber: index,
            dataUrl: canvas.toDataURL('image/png'),
          })
        }

        if (!cancelled) {
          setPages(renderedPages)
        }
      } catch (renderError) {
        if (!cancelled) {
          const message = renderError instanceof Error ? renderError.message : 'Unable to render this PDF preview.'
          setError(message)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void renderPreview()

    return () => {
      cancelled = true
    }
  }, [url])

  if (loading) {
    return (
      <div className="flex min-h-[78vh] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading up to six PDF pages…
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
        <p className="text-amber-800/90">Open the PDF directly to preview the full document.</p>
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex text-sm font-semibold text-amber-900 underline underline-offset-4">
          Open full PDF
        </a>
      </div>
    )
  }

  return (
    <section className="space-y-3 bg-slate-50 p-3 md:p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-700">PDF preview</p>
          <h2 className="text-base font-semibold text-slate-900">Showing the first {pages.length} page{pages.length === 1 ? '' : 's'} of {title}</h2>
        </div>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">Max 6 pages</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {pages.map((page) => (
          <article key={`${url}-${page.pageNumber}`} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>Page {page.pageNumber}</span>
              <span>Preview</span>
            </div>
            <img src={page.dataUrl} alt={`${title} page ${page.pageNumber}`} className="h-auto w-full rounded-lg border border-slate-200 bg-white object-contain" />
          </article>
        ))}
      </div>

      <p className="text-xs text-slate-500">This preview is limited to six pages for faster loading and a cleaner full-page experience.</p>
    </section>
  )
}
