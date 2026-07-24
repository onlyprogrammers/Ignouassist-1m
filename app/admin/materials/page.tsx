'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileCheck, Loader2, CheckCircle, XCircle, ExternalLink,
  Trash2, ChevronDown, ChevronUp, FileText, ImageIcon, X, Image,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { materialPdfPreviewSrc, materialThumbnailSrc } from '@/lib/thumbnail-url'

type Material = {
  id: string
  title: string
  description: string | null
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  price_paise: number
  seller_name: string | null
  seller_email: string | null
  status: string
  created_at: string
  file_url: string
  preview_url: string | null
  thumbnail_url?: string | null
  subject?: string | null
  access_type?: string
}

function statusBadgeClass(status: string) {
  const map: Record<string, string> = {
    approved: 'bg-green-900/50 text-green-300 border-green-700',
    pending: 'bg-yellow-900/50 text-yellow-300 border-yellow-700',
    rejected: 'bg-red-900/50 text-red-300 border-red-700',
  }
  return map[status] || 'bg-slate-700 text-slate-300 border-slate-600'
}

// ── Detail Panel ──────────────────────────────────────────────────────────────

function MaterialDetailPanel({ material, onClose }: { material: Material; onClose: () => void }) {
  const thumbSrc = materialThumbnailSrc(material)
  const embedSrc = materialPdfPreviewSrc(material.file_url)

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 overflow-y-auto">
      <div className="w-full max-w-5xl rounded-xl border border-slate-700 bg-slate-950 shadow-2xl mt-4 mb-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-700">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-1.5 mb-1">
              <Badge variant="outline" className={`text-xs ${statusBadgeClass(material.status)}`}>{material.status}</Badge>
              <Badge variant="outline" className="text-xs border-slate-600 text-slate-300 capitalize">{material.material_type}</Badge>
              {material.programme && <Badge variant="outline" className="text-xs border-slate-600 text-slate-400">{material.programme.toUpperCase()}</Badge>}
              {material.course_code && <Badge variant="outline" className="text-xs border-purple-700 text-purple-300">{material.course_code}</Badge>}
              {material.semester && <Badge variant="outline" className="text-xs border-blue-700 text-blue-300">{material.semester}</Badge>}
            </div>
            <h2 className="text-lg font-bold text-white truncate">{material.title}</h2>
            {material.seller_name && (
              <p className="text-xs text-slate-400 mt-0.5">
                by {material.seller_name}{material.seller_email ? ` · ${material.seller_email}` : ''}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid lg:grid-cols-[1fr_1.6fr] gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-700">
          {/* Left: metadata + thumbnail */}
          <div className="p-5 space-y-4">
            {material.description && (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Description</p>
                <p className="text-sm text-slate-300 leading-relaxed">{material.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-slate-900 border border-slate-700 p-3">
                <p className="text-xs text-slate-500 mb-0.5">Price</p>
                <p className="font-semibold text-white">
                  {material.price_paise === 0 ? 'Free' : `₹${(material.price_paise / 100).toFixed(0)}`}
                </p>
              </div>
              <div className="rounded-lg bg-slate-900 border border-slate-700 p-3">
                <p className="text-xs text-slate-500 mb-0.5">Submitted</p>
                <p className="font-semibold text-white text-xs">
                  {new Date(material.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Thumbnail */}
            {thumbSrc ? (
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Thumbnail</p>
                <img
                  src={thumbSrc}
                  alt="Thumbnail"
                  className="w-full max-h-48 object-contain rounded-lg border border-slate-700 bg-slate-900"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-900 p-6 gap-2">
                <ImageIcon className="h-8 w-8 text-slate-600" />
                <p className="text-xs text-slate-500">No thumbnail</p>
              </div>
            )}

            {/* File URL */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">File URL</p>
              <a
                href={material.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 break-all flex items-start gap-1"
              >
                <ExternalLink className="h-3 w-3 shrink-0 mt-0.5" />
                {material.file_url}
              </a>
            </div>
          </div>

          {/* Right: PDF viewer */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-700 bg-slate-900/50">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" /> PDF Preview
              </span>
              <a
                href={material.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                Open full screen <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <iframe
              src={embedSrc}
              className="w-full flex-1"
              style={{ minHeight: '520px', border: 'none', background: '#1e293b' }}
              title={material.title}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function AdminMaterialsPage() {
  const router = useRouter()
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null)
  const [backfilling, setBackfilling] = useState(false)
  const [backfillMsg, setBackfillMsg] = useState('')

  async function load() {
    const res = await fetch('/api/admin/materials')
    if (res.status === 401) { router.push('/admin'); return }
    const data = await res.json()
    if (data?.materials) setMaterials(data.materials)
    setLoading(false)
  }

  async function updateStatus(id: string, status: string) {
    setUpdating(id)
    await fetch('/api/admin/materials', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    setMaterials((prev) => prev.map((m) => m.id === id ? { ...m, status } : m))
    if (selectedMaterial?.id === id) setSelectedMaterial((prev) => prev ? { ...prev, status } : null)
    setUpdating(null)
  }

  async function deleteMaterial(id: string) {
    if (!confirm('Are you sure you want to permanently delete this material?')) return
    setDeleting(id)
    await fetch(`/api/admin/materials?id=${id}`, { method: 'DELETE' })
    setMaterials((prev) => prev.filter((m) => m.id !== id))
    if (selectedMaterial?.id === id) setSelectedMaterial(null)
    setDeleting(null)
  }

  useEffect(() => { load() }, [])

  async function backfillThumbnails() {
    setBackfilling(true)
    setBackfillMsg('Generating thumbnails for materials without one…')
    let totalProcessed = 0
    let totalFailed = 0
    try {
      for (let round = 0; round < 20; round += 1) {
        const res = await fetch('/api/admin/ai-import/scrape', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'backfill-thumbnails', batchSize: 5 }),
        })
        const data = await res.json()
        if (!res.ok) {
          setBackfillMsg(data.error || 'Backfill failed')
          return
        }
        if (data.processed === 0) break
        totalProcessed += data.processed
        totalFailed += data.failed || 0
        setBackfillMsg(`Generated ${totalProcessed} thumbnail${totalProcessed !== 1 ? 's' : ''}…`)
      }
      setBackfillMsg(
        totalProcessed === 0
          ? 'All materials already have thumbnails ✓'
          : `Done: ${totalProcessed} thumbnail${totalProcessed !== 1 ? 's' : ''} generated${totalFailed > 0 ? `, ${totalFailed} failed` : ''}.`
      )
      await load()
    } catch {
      setBackfillMsg('Backfill failed — check console')
    } finally {
      setBackfilling(false)
    }
  }

  const filtered = filter === 'all' ? materials : materials.filter((m) => m.status === filter)
  const counts = {
    all: materials.length,
    pending: materials.filter((m) => m.status === 'pending').length,
    approved: materials.filter((m) => m.status === 'approved').length,
    rejected: materials.filter((m) => m.status === 'rejected').length,
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
    </div>
  )

  return (
    <>
      {selectedMaterial && (
        <MaterialDetailPanel
          material={selectedMaterial}
          onClose={() => setSelectedMaterial(null)}
        />
      )}

      <div className="px-4 py-6 lg:px-8 lg:py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileCheck className="h-6 w-6 text-green-400" /> Materials Approval
          </h1>
          <p className="text-slate-400 text-sm mt-1">Review and approve uploaded study materials</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              variant="outline"
              onClick={backfillThumbnails}
              disabled={backfilling}
              className="border-cyan-700 text-cyan-300 hover:bg-cyan-900/20 h-8 text-xs gap-1.5"
            >
              {backfilling
                ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                : <ImageIcon className="h-3.5 w-3.5" />}
              {backfilling ? 'Generating…' : 'Generate Missing Thumbnails'}
            </Button>
            {backfillMsg && (
              <span className="text-xs text-slate-400">{backfillMsg}</span>
            )}
          </div>
        </div>

        {/* Filter tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-xl border p-4 text-left transition-all ${
                filter === s
                  ? 'border-blue-600 bg-blue-900/30'
                  : 'border-slate-700 bg-slate-900 hover:border-slate-500'
              }`}
            >
              <p className="text-xl font-bold">{counts[s]}</p>
              <p className="text-xs text-slate-400 capitalize mt-1">{s === 'all' ? 'All Materials' : s}</p>
            </button>
          ))}
        </div>

        {/* Materials list */}
        <div className="rounded-xl border border-slate-700 bg-slate-900 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-700 flex items-center gap-2">
            <h2 className="font-semibold text-sm capitalize">{filter} Materials</h2>
            <Badge variant="outline" className="ml-auto border-slate-600 text-slate-400 text-xs">{filtered.length}</Badge>
          </div>

          {filtered.length === 0 ? (
            <div className="px-5 py-10 text-center text-slate-500 text-sm">No materials found.</div>
          ) : (
            <div className="divide-y divide-slate-800">
              {filtered.map((m) => (
                <div key={m.id} className="px-5 py-4 hover:bg-slate-800/50 transition-colors">
                  <div className="flex items-start gap-4">
                    {/* Thumbnail */}
                    <div
                      className="shrink-0 w-14 h-14 rounded-lg overflow-hidden border border-slate-700 bg-slate-800 cursor-pointer"
                      onClick={() => setSelectedMaterial(m)}
                    >
                      {materialThumbnailSrc(m) ? (
                        <img src={materialThumbnailSrc(m)} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FileText className="h-6 w-6 text-slate-600" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <button
                          onClick={() => setSelectedMaterial(m)}
                          className="font-semibold text-sm text-white hover:text-blue-300 transition-colors text-left truncate"
                        >
                          {m.title}
                        </button>
                        <Badge variant="outline" className={`text-xs shrink-0 ${statusBadgeClass(m.status)}`}>{m.status}</Badge>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                        <span className="capitalize">{m.material_type}</span>
                        {m.programme && <span>· {m.programme.toUpperCase()}</span>}
                        {m.course_code && <span>· {m.course_code}</span>}
                        {m.semester && <span className="text-purple-400">· {m.semester}</span>}
                        {m.price_paise > 0 && <span className="text-green-400">· ₹{(m.price_paise / 100).toFixed(0)}</span>}
                        {m.price_paise === 0 && <span className="text-blue-400">· Free</span>}
                      </div>
                      {m.seller_name && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          by {m.seller_name}{m.seller_email ? ` (${m.seller_email})` : ''}
                        </p>
                      )}
                      <p className="text-xs text-slate-600 mt-0.5">
                        {new Date(m.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-slate-400 hover:text-blue-300 h-7 px-2 text-xs gap-1"
                        onClick={() => setSelectedMaterial(m)}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View
                      </Button>
                      {m.status !== 'approved' && (
                        <Button
                          size="sm"
                          className="bg-green-700 hover:bg-green-600 text-white h-7 px-2 text-xs"
                          onClick={() => updateStatus(m.id, 'approved')}
                          disabled={updating === m.id || deleting === m.id}
                        >
                          {updating === m.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3 mr-1" />}
                          Approve
                        </Button>
                      )}
                      {m.status !== 'rejected' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-700 text-red-400 hover:bg-red-900/20 h-7 px-2 text-xs"
                          onClick={() => updateStatus(m.id, 'rejected')}
                          disabled={updating === m.id || deleting === m.id}
                        >
                          <XCircle className="h-3 w-3 mr-1" />
                          Reject
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-500 hover:text-red-400 hover:bg-red-900/20 h-7 w-7 p-0"
                        onClick={() => deleteMaterial(m.id)}
                        disabled={deleting === m.id || updating === m.id}
                        title="Delete permanently"
                      >
                        {deleting === m.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
