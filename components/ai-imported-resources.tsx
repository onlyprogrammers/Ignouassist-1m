'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bot, BookOpen, Download, ExternalLink, FileText, Loader2, Sparkles } from 'lucide-react'
import LazySeqImage from './ui/lazy-seq-image'
import { getMaterialPath } from '@/lib/seo'
import { materialThumbnailSrc } from '@/lib/thumbnail-url'

type AiMaterial = {
  id: string
  title: string
  material_type: string
  programme: string | null
  course_code: string | null
  subject: string | null
  semester: string | null
  access_type: string
  price_paise: number
  file_url: string
  thumbnail_url: string | null
  preview_url: string | null
  created_at: string
  download_count: number
  view_count: number
}

type Props = {
  programme?: string
  type?: string
  limit?: number
  title?: string
  subtitle?: string
  compact?: boolean
}

function typeColor(type: string) {
  switch (type) {
    case 'assignment': return 'bg-orange-100 text-orange-700'
    case 'notes':      return 'bg-violet-100 text-violet-700'
    case 'book':       return 'bg-blue-100 text-blue-700'
    case 'paper':      return 'bg-emerald-100 text-emerald-700'
    default:           return 'bg-slate-100 text-slate-600'
  }
}

function typeLabel(type: string) {
  if (type === 'assignment') return 'Assignment'
  if (type === 'notes')      return 'Notes'
  if (type === 'book')       return 'Book'
  if (type === 'paper')      return 'Question Paper'
  return 'Material'
}

function MaterialCard({ m, compact }: { m: AiMaterial; compact?: boolean }) {
  const href = getMaterialPath(m)
  const isFree = m.price_paise === 0
  const thumb = materialThumbnailSrc(m)

  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
    >
      {/* Thumbnail */}
      <div className="relative h-[76px] shrink-0 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-50">
        {thumb ? (
          <LazySeqImage src={thumb} alt={m.title} className="h-full w-full object-cover object-top transition group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FileText className="h-8 w-8 text-slate-300" />
          </div>
        )}
        <span className={`absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-[8px] font-bold ${typeColor(m.material_type)}`}>
          {typeLabel(m.material_type)}
        </span>
        <span className={`absolute right-1.5 top-1.5 rounded px-1.5 py-0.5 text-[8px] font-bold ${isFree ? 'bg-green-500 text-white' : 'bg-slate-800 text-white'}`}>
          {isFree ? 'Free' : `₹${m.price_paise / 100}`}
        </span>
        {/* AI badge */}
        <span className="absolute bottom-1 right-1 inline-flex items-center gap-0.5 rounded bg-blue-600/90 px-1 py-0.5 text-[7px] font-bold text-white">
          <Bot className="h-2 w-2" /> AI
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-0.5 p-2">
        {m.course_code && (
          <span className="text-[9px] font-black uppercase tracking-wide text-slate-400">{m.course_code}</span>
        )}
        <h3 className="line-clamp-2 text-[10px] font-bold leading-tight text-slate-900 group-hover:text-blue-600 transition-colors sm:text-[11px]">
          {m.title}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-1 text-[9px] text-slate-400 border-t border-slate-100">
          {m.programme && <span>{m.programme}</span>}
          <span className="inline-flex items-center gap-0.5 ml-auto">
            <Download className="h-2.5 w-2.5" />
            {(m.download_count ?? 0).toLocaleString()}
          </span>
        </div>
      </div>
    </Link>
  )
}

export default function AiImportedResources({
  programme,
  type,
  limit = 12,
  title = 'AI-Imported Resources',
  subtitle = 'Materials sourced and verified by our AI import system.',
  compact = false,
}: Props) {
  const [materials, setMaterials] = useState<AiMaterial[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams({ limit: String(limit) })
    if (programme) params.set('programme', programme)
    if (type) params.set('type', type)

    fetch(`/api/materials/ai-imported?${params}`)
      .then((r) => r.ok ? r.json() : { materials: [] })
      .then((data) => setMaterials(Array.isArray(data.materials) ? data.materials : []))
      .catch(() => setMaterials([]))
      .finally(() => setLoading(false))
  }, [programme, type, limit])

  if (loading) {
    return (
      <section className="py-4 px-4">
        <div className="flex items-center gap-2 mb-3">
          <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
          <span className="text-sm text-slate-500">Loading AI resources…</span>
        </div>
      </section>
    )
  }

  if (materials.length === 0) return null

  return (
    <section className="py-4 px-2 sm:px-4">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-3 flex items-end justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-sm">
              <Sparkles className="h-4 w-4 text-white" />
            </span>
            <div>
              <h2 className="text-base font-black tracking-tight text-slate-900 sm:text-lg">
                {title}
              </h2>
              <p className="text-[11px] text-slate-500 sm:text-xs">{subtitle}</p>
            </div>
          </div>
          <Link
            href="/materials"
            className="hidden shrink-0 items-center gap-1 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 shadow-sm transition hover:shadow-md sm:inline-flex"
          >
            View all <ExternalLink className="h-3 w-3" />
          </Link>
        </div>

        {/* Cards */}
        <div className={`grid gap-2 ${compact
          ? 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6'
          : 'grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'
        }`}>
          {materials.map((m) => (
            <MaterialCard key={m.id} m={m} compact={compact} />
          ))}
        </div>

        {/* Footer note */}
        <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-[10px] text-blue-700 sm:text-xs">
          <Bot className="h-3.5 w-3.5 shrink-0" />
          <span>These materials were found and verified by our AI from IGNOU's official sources (eGyankosh, webservices.ignou.ac.in) and are available for free download.</span>
        </div>
      </div>
    </section>
  )
}
