'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  BookOpen,
  Briefcase,
  Download,
  Eye,
  FileText,
  Filter,
  GraduationCap,
  IndianRupee,
  Layers,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { getMaterialPath } from '@/lib/seo'
import MaterialShowcase from '@/components/material-showcase'
import { materialThumbnailSrc } from '@/lib/thumbnail-url'

type Material = {
  id: string
  title: string
  description: string | null
  material_type: string
  programme: string | null
  course_code: string | null
  semester: string | null
  price_paise: number
  file_url: string
  preview_url?: string | null
  thumbnail_url?: string | null
  seller_name: string | null
}

const SEMESTER_ORDER = [
  'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
  'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8',
  'Yearly 1', 'Yearly 2', 'Yearly 3', 'Yearly 4',
  'Half Yearly 1', 'Half Yearly 2', 'Other',
]

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types', icon: Layers, color: 'bg-slate-100 text-slate-700 border-slate-300' },
  { value: 'assignment', label: 'Assignments', icon: Briefcase, color: 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-300' },
  { value: 'notes', label: 'Notes', icon: FileText, color: 'bg-sky-100 text-sky-700 border-sky-300' },
  { value: 'book', label: 'Books', icon: BookOpen, color: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  { value: 'paper', label: 'Papers', icon: GraduationCap, color: 'bg-amber-100 text-amber-700 border-amber-300' },
]

const PRICE_OPTIONS = [
  { value: 'all', label: 'Any Price' },
  { value: 'free', label: 'Free Only' },
  { value: 'paid', label: 'Paid Only' },
]

function TypeIcon({ type, className = '' }: { type: string; className?: string }) {
  const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    assignment: Briefcase,
    notes: FileText,
    book: BookOpen,
    paper: GraduationCap,
  }
  const Icon = icons[type] || Layers
  return <Icon className={className} />
}

function typeCardColor(type: string) {
  switch (type) {
    case 'assignment': return 'border-fuchsia-200 bg-gradient-to-br from-fuchsia-50 to-white'
    case 'notes': return 'border-sky-200 bg-gradient-to-br from-sky-50 to-white'
    case 'book': return 'border-emerald-200 bg-gradient-to-br from-emerald-50 to-white'
    case 'paper': return 'border-amber-200 bg-gradient-to-br from-amber-50 to-white'
    default: return 'border-slate-200 bg-white'
  }
}

function typeIconBg(type: string) {
  switch (type) {
    case 'assignment': return 'bg-fuchsia-100 text-fuchsia-600'
    case 'notes': return 'bg-sky-100 text-sky-600'
    case 'book': return 'bg-emerald-100 text-emerald-600'
    case 'paper': return 'bg-amber-100 text-amber-600'
    default: return 'bg-slate-100 text-slate-600'
  }
}

function typeBadge(type: string) {
  switch (type) {
    case 'assignment': return 'bg-fuchsia-100 text-fuchsia-700'
    case 'notes': return 'bg-sky-100 text-sky-700'
    case 'book': return 'bg-emerald-100 text-emerald-700'
    case 'paper': return 'bg-amber-100 text-amber-700'
    default: return 'bg-slate-100 text-slate-700'
  }
}

function sortSemesters(a: string, b: string) {
  const ai = SEMESTER_ORDER.indexOf(a)
  const bi = SEMESTER_ORDER.indexOf(b)
  if (ai !== -1 && bi !== -1) return ai - bi
  if (ai !== -1) return -1
  if (bi !== -1) return 1
  return a.localeCompare(b)
}

export default function ResourcesClient() {
  const [programme, setProgramme] = useState('')
  const [programmeInput, setProgrammeInput] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [priceFilter, setPriceFilter] = useState('all')
  const [semesterFilter, setSemesterFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [materials, setMaterials] = useState<Material[]>([])
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const fetchMaterials = useCallback(async () => {
    if (!programme.trim()) {
      setMaterials([])
      return
    }
    setLoading(true)
    try {
      const params = new URLSearchParams({ status: 'approved', programme: programme.trim().toUpperCase() })
      if (typeFilter !== 'all') params.set('type', typeFilter)
      const res = await fetch(`/api/materials?${params}`)
      const data = await res.json()
      setMaterials(data.materials || [])
    } catch {
      setMaterials([])
    } finally {
      setLoading(false)
    }
  }, [programme, typeFilter])

  useEffect(() => {
    const stored = localStorage.getItem('userProgrammeCode')
    if (stored) {
      setProgramme(stored)
      setProgrammeInput(stored)
    }
  }, [])

  useEffect(() => {
    fetchMaterials()
  }, [fetchMaterials])

  const filtered = materials.filter((m) => {
    if (priceFilter === 'free' && m.price_paise !== 0) return false
    if (priceFilter === 'paid' && m.price_paise === 0) return false
    if (semesterFilter !== 'all') {
      const sem = m.semester || 'Other'
      if (sem !== semesterFilter) return false
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const haystack = [m.title, m.description, m.course_code, m.programme, m.seller_name]
        .filter(Boolean).join(' ').toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })

  const grouped = new Map<string, Material[]>()
  for (const m of filtered) {
    const key = m.semester || 'Other'
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(m)
  }
  const semesterEntries = Array.from(grouped.entries()).sort(([a], [b]) => sortSemesters(a, b))

  const availableSemesters = Array.from(
    new Set(materials.map((m) => m.semester || 'Other'))
  ).sort(sortSemesters)

  function handleProgrammeSubmit(e: React.FormEvent) {
    e.preventDefault()
    const code = programmeInput.trim().toUpperCase()
    setProgramme(code)
    if (code) localStorage.setItem('userProgrammeCode', code)
  }

  return (
    <div>
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-1">
            <BookOpen className="h-7 w-7 text-blue-600" />
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Browse Resources</h1>
          </div>
          <p className="text-gray-500 text-sm">
            Filter IGNOU study materials by programme, semester, type and price — all in one place.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4">
        <form onSubmit={handleProgrammeSubmit} className="flex gap-2 mb-5">
          <div className="relative flex-1 max-w-xs">
            <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Programme code (e.g. BCA, BA, MCA)"
              value={programmeInput}
              onChange={(e) => setProgrammeInput(e.target.value)}
              className="pl-9 uppercase"
            />
          </div>
          <Button type="submit" className="shrink-0">Search</Button>
          {programme && (
            <Badge className="self-center bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1.5 text-sm font-semibold">
              {programme}
            </Badge>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search title, course code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters((v) => !v)}
            className={`gap-1.5 ${showFilters ? 'bg-blue-50 border-blue-300 text-blue-700' : ''}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {(typeFilter !== 'all' || priceFilter !== 'all' || semesterFilter !== 'all') && (
              <span className="ml-1 rounded-full bg-blue-600 text-white text-[10px] w-4 h-4 flex items-center justify-center">
                {[typeFilter !== 'all', priceFilter !== 'all', semesterFilter !== 'all'].filter(Boolean).length}
              </span>
            )}
          </Button>
        </div>

        {showFilters && (
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Type</p>
              <div className="flex flex-wrap gap-2">
                {TYPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setTypeFilter(opt.value)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition ${
                      typeFilter === opt.value
                        ? opt.color + ' ring-2 ring-offset-1 ring-blue-400'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <opt.icon className="h-3.5 w-3.5" />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Price</p>
              <div className="flex flex-wrap gap-2">
                {PRICE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setPriceFilter(opt.value)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                      priceFilter === opt.value
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {availableSemesters.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Semester / Year</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSemesterFilter('all')}
                    className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                      semesterFilter === 'all'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    All Semesters
                  </button>
                  {availableSemesters.map((sem) => (
                    <button
                      key={sem}
                      onClick={() => setSemesterFilter(sem)}
                      className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                        semesterFilter === sem
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {sem}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {(typeFilter !== 'all' || priceFilter !== 'all' || semesterFilter !== 'all') && (
              <button
                onClick={() => { setTypeFilter('all'); setPriceFilter('all'); setSemesterFilter('all') }}
                className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" /> Clear all filters
              </button>
            )}
          </div>
        )}

        {!programme && (
          <div className="text-center py-16 rounded-xl border border-dashed border-gray-300 bg-white">
            <GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Enter your programme code above to browse resources</p>
            <p className="text-xs text-gray-400 mt-1">e.g. BCA, BA, MA, MCA, MSCMACS</p>
          </div>
        )}

        {programme && loading && (
          <div className="flex justify-center py-16">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          </div>
        )}

        {programme && !loading && filtered.length === 0 && (
          <div className="text-center py-14 rounded-xl border border-dashed border-gray-300 bg-white">
            <Filter className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No materials found</p>
            <p className="text-xs text-gray-400 mt-1">
              {materials.length > 0 ? 'Try adjusting your filters.' : `No approved materials for ${programme} yet.`}
            </p>
            {materials.length === 0 && (
              <Link href="/materials" className="mt-3 inline-block text-sm text-blue-600 hover:underline">
                Be the first to upload →
              </Link>
            )}
          </div>
        )}

        {!loading && semesterEntries.length > 0 && (
          <MaterialShowcase
            title={semesterFilter === 'all' ? `${programme} Materials` : `${semesterFilter} - Materials`}
            subtitle="Swipe to explore notes, assignments and more."
            materials={filtered}
            getHref={getMaterialPath}
            semesterTabs={availableSemesters.map((sem) => ({
              label: sem,
              count: materials.filter((m) => (m.semester || 'Other') === sem).length,
            }))}
            activeSemester={semesterFilter}
            onSemesterSelect={setSemesterFilter}
            showFilter
            onFilterClick={() => setShowFilters((value) => !value)}
            viewAllHref="/resources"
          />
        )}

        {false && !loading && semesterEntries.length > 0 && (
          <div className="space-y-8">
            {semesterEntries.map(([sem, items]) => (
              <div key={sem}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center gap-2 bg-blue-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold shadow-sm">
                    <Layers className="h-4 w-4" />
                    {sem}
                  </div>
                  <span className="text-xs text-gray-400 font-medium">{items.length} item{items.length !== 1 ? 's' : ''}</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((m) => {
                    const thumbnailSrc = materialThumbnailSrc(m)
                    return (
                    <article
                      key={m.id}
                      className={`rounded-xl border shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 overflow-hidden ${typeCardColor(m.material_type)}`}
                    >
                      {thumbnailSrc && (
                        <div className="relative h-32 overflow-hidden bg-gray-100">
                          <img src={thumbnailSrc} alt={m.title} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                          <div className="absolute bottom-2 left-2 flex gap-1.5">
                            <span className={`text-[10px] font-semibold rounded-full px-2 py-0.5 ${typeBadge(m.material_type)}`}>
                              {m.material_type}
                            </span>
                            {m.course_code && (
                              <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-white/80 text-slate-700">
                                {m.course_code}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      <div className="p-3">
                        {!thumbnailSrc && (
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`shrink-0 h-8 w-8 rounded-lg flex items-center justify-center ${typeIconBg(m.material_type)}`}>
                              <TypeIcon type={m.material_type} className="h-4 w-4" />
                            </div>
                            <div className="flex flex-wrap gap-1">
                              <span className={`text-[10px] font-semibold rounded-full px-2 py-0.5 ${typeBadge(m.material_type)}`}>
                                {m.material_type}
                              </span>
                              {m.course_code && (
                                <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-slate-100 text-slate-600">
                                  {m.course_code}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{m.title}</h3>
                        {m.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{m.description}</p>
                        )}
                        {m.seller_name && (
                          <p className="text-xs text-gray-400 mt-1">By {m.seller_name}</p>
                        )}
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-blue-600">
                            {m.price_paise === 0 ? 'Free' : `₹${m.price_paise / 100}`}
                          </span>
                          <div className="flex gap-1.5">
                            <Link
                              href={getMaterialPath(m)}
                              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
                            >
                              <Eye className="h-3 w-3" />
                              View
                            </Link>
                            {m.price_paise > 0 ? (
                              <Link
                                href={getMaterialPath(m)}
                                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
                              >
                                <IndianRupee className="h-3 w-3" />
                                Buy
                              </Link>
                            ) : (
                              <a
                                href={`/api/materials/${m.id}/download`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
                              >
                                <Download className="h-3 w-3" />
                                Download
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
