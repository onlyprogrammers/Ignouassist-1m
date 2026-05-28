'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  FileText,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
} from 'lucide-react'
import { getMaterialPath } from '@/lib/seo'

interface DbMaterialItem {
  id: string
  title: string
  material_type: string
  description: string | null
  programme: string | null
  course_code: string | null
  price_paise: number
  file_url: string
  seller_name: string | null
  thumbnail_url?: string | null
  preview_url?: string | null
  view_count?: number
  download_count?: number
  likes_count?: number
  rating?: number
  review_count?: number
}

interface Programme {
  title: string
  link: string
}

function extractProgrammeCode(title: string): string {
  const match = title.match(/\(([^)]+)\)/)
  return match ? match[1] : title
}

function formatPrice(pricePaise: number) {
  return pricePaise === 0 ? 'Free' : `Rs. ${pricePaise / 100}`
}

function getTypeLabel(type: string) {
  if (type === 'notes') return 'Notes'
  if (type === 'assignment') return 'Assignment'
  if (type === 'book') return 'Book'
  if (type === 'paper') return 'Paper'
  return 'Material'
}

function getTypeBadgeClass(type: string) {
  switch (type) {
    case 'notes':
      return 'bg-blue-100 text-blue-700'
    case 'assignment':
      return 'bg-fuchsia-100 text-fuchsia-700'
    case 'book':
      return 'bg-emerald-100 text-emerald-700'
    default:
      return 'bg-amber-100 text-amber-700'
  }
}

function materialHref(resource: DbMaterialItem) {
  return getMaterialPath(resource)
}

export default function ResourceSuggestion() {
  const [programme, setProgramme] = useState<string | null>(null)
  const [programmeCode, setProgrammeCode] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [displayedResources, setDisplayedResources] = useState<DbMaterialItem[]>([])
  const [allResources, setAllResources] = useState<DbMaterialItem[]>([])
  const [itemsToShow, setItemsToShow] = useState(4)
  const [filteredProgrammes, setFilteredProgrammes] = useState<Programme[]>([])
  const [programmesList, setProgrammesList] = useState<Programme[]>([])
  const [loading, setLoading] = useState(false)
  const [offerSeconds, setOfferSeconds] = useState(79)
  const [detailedResources, setDetailedResources] = useState<Record<string, DbMaterialItem>>({})

  useEffect(() => {
    const savedProgramme = localStorage.getItem('userProgramme')
    const savedProgrammeCode = localStorage.getItem('userProgrammeCode')

    if (savedProgramme) {
      setProgramme(savedProgramme)
      setProgrammeCode(savedProgrammeCode || extractProgrammeCode(savedProgramme))
    } else {
      setShowModal(true)
    }
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/programmes.json')
        const json = await res.json()
        setProgrammesList(json.papers || [])
      } catch {
        setProgrammesList([])
      }
    }

    fetchData()
  }, [])

  useEffect(() => {
    if (!programmeCode) return

    const fetchMaterials = async () => {
      setLoading(true)
      try {
        const res = await fetch(
          `/api/materials?programme=${encodeURIComponent(programmeCode)}&status=approved&sort=popular&recommended=true&limit=20&light=true`
        )
        const json = await res.json()
        const items: DbMaterialItem[] = json.materials || []
        setAllResources(items)
        setDisplayedResources(items.slice(0, itemsToShow))
      } catch {
        setAllResources([])
        setDisplayedResources([])
      } finally {
        setLoading(false)
      }
    }

    fetchMaterials()
  }, [programmeCode, itemsToShow])

  useEffect(() => {
    setDisplayedResources(allResources.slice(0, itemsToShow))
  }, [itemsToShow, allResources])

  useEffect(() => {
    const timer = window.setInterval(() => {
      setOfferSeconds((current) => (current > 0 ? current - 1 : 79))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!programmeCode || allResources.length === 0) return

    let cancelled = false

    const loadDetailsSequentially = async () => {
      for (const item of allResources) {
        if (cancelled) return
        try {
          const res = await fetch(`/api/materials?ids=${encodeURIComponent(item.id)}&status=approved`)
          const json = await res.json()
          const detail: DbMaterialItem | undefined = json.materials?.[0]
          if (detail && !cancelled) {
            setDetailedResources((current) => ({ ...current, [item.id]: detail }))
          }
        } catch {
          // Keep lightweight list data when a detail lookup fails.
        }
      }
    }

    loadDetailsSequentially()
    return () => {
      cancelled = true
    }
  }, [programmeCode, allResources])

  const handleSelectProgramme = (prog: Programme) => {
    const code = extractProgrammeCode(prog.title)
    localStorage.setItem('userProgramme', prog.title)
    localStorage.setItem('userProgrammeCode', code)
    setProgramme(prog.title)
    setProgrammeCode(code)
    setItemsToShow(4)
    setShowModal(false)
  }

  const handleSearch = (value: string) => {
    setSearchTerm(value)
    const filtered = programmesList
      .filter((p) => p.title.toLowerCase().includes(value.toLowerCase()))
      .slice(0, 8)
    setFilteredProgrammes(filtered)
  }

  const handleChangeProgramme = () => {
    setSearchTerm('')
    setFilteredProgrammes([])
    setShowModal(true)
  }

  const assignments = allResources.filter((r) => r.material_type === 'assignment')
  const notesCount = allResources.filter((r) => r.material_type === 'notes').length
  const booksCount = allResources.filter((r) => r.material_type === 'book').length
  const freeResources = allResources.filter((r) => r.price_paise === 0)
  const displayedResourceDetails = displayedResources.map((resource) => detailedResources[resource.id] ?? resource)

  const timerDisplay = useMemo(() => {
    const minutes = Math.floor(offerSeconds / 60).toString().padStart(2, '0')
    const seconds = (offerSeconds % 60).toString().padStart(2, '0')
    return `${minutes}:${seconds}`
  }, [offerSeconds])

  const dealCards = [
    {
      title: 'Notes',
      count: `${notesCount || displayedResources.length || 1}+ curated`,
      copy: 'Handpicked notes to help you learn better.',
      badge: '20% OFF',
      image: '/study-deals/notes.png',
      href: '/notes',
      tone: 'blue',
      icon: FileText,
    },
    {
      title: 'Assignment',
      count: `${assignments.length || 1}+ ready`,
      copy: 'Ready-to-use assignments to save your time.',
      badge: 'Best deal',
      image: '/study-deals/assignment.png',
      href: programmeCode ? `/assignments/${programmeCode.toLowerCase()}` : '/assignments',
      tone: 'violet',
      icon: Briefcase,
    },
    {
      title: 'Books',
      count: `${booksCount || freeResources.length || 6}+ resources`,
      copy: 'Top books and references for deeper knowledge.',
      badge: 'Hot',
      image: '/study-deals/books.png',
      href: '/resources',
      tone: 'green',
      icon: BookOpen,
    },
  ]

  const dealCardTones = {
    blue: {
      badge: 'bg-blue-100 text-blue-700',
      line: 'bg-blue-200',
      action: 'text-blue-700',
      wave: 'bg-blue-100',
    },
    violet: {
      badge: 'bg-rose-100 text-rose-600',
      line: 'bg-violet-200',
      action: 'text-violet-700',
      wave: 'bg-violet-100',
    },
    green: {
      badge: 'bg-green-100 text-green-700',
      line: 'bg-green-200',
      action: 'text-emerald-700',
      wave: 'bg-green-100',
    },
  }

  return (
    <section className="relative bg-[#fbf8f4] px-1.5 py-2 sm:px-4 sm:py-5 lg:py-7">
      <style jsx>{`
        @keyframes dealFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }

        @keyframes sparkleBlink {
          0%, 100% { opacity: 0.55; transform: scale(0.92); }
          50% { opacity: 1; transform: scale(1.05); }
        }
      `}</style>

      <div className="mx-auto max-w-5xl rounded-[14px] border border-white bg-[#fffaf4] p-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.09)] ring-1 ring-slate-200/80 sm:rounded-[18px] sm:p-3.5 lg:p-4">
        <div className="relative overflow-hidden rounded-[12px] bg-[radial-gradient(circle_at_12%_14%,#fff_0,#fff7ef_35%,#fffaf4_72%)] px-2 pb-2 pt-2.5 sm:rounded-[16px] sm:px-4 sm:pb-4">
          <div className="pointer-events-none absolute left-5 top-28 hidden grid-cols-5 gap-2 opacity-35 sm:grid">
            {Array.from({ length: 20 }).map((_, index) => (
              <span key={index} className="h-1.5 w-1.5 rounded-full bg-rose-200" />
            ))}
          </div>
          <div className="pointer-events-none absolute right-0 top-24 h-20 w-10 rounded-l-full bg-indigo-100/60" />
          <div className="pointer-events-none absolute right-8 top-36 h-8 w-20 rotate-[-18deg] rounded-full border-t-2 border-indigo-300/70" />

          <div className="relative z-10 grid grid-cols-[80px_1fr_92px] items-start gap-1.5 sm:grid-cols-[150px_1fr_170px] sm:gap-2 lg:grid-cols-[170px_1fr_190px]">
            <div className="flex justify-start">
              <div className="flex min-h-9 w-full items-center gap-1.5 rounded-full border border-slate-100 bg-white/95 px-1.5 shadow-[0_6px_14px_rgba(15,23,42,0.08)] sm:min-h-[58px] sm:max-w-[170px] sm:gap-2.5 sm:px-3">
                <div className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100 shadow-inner sm:h-10 sm:w-10">
                  <Timer className="h-3.5 w-3.5 text-rose-500 sm:h-6 sm:w-6" />
                  <span className="absolute right-1 top-1 h-2 w-0.5 origin-bottom rotate-45 rounded-full bg-rose-500 sm:right-1.5 sm:top-1.5 sm:h-2.5" />
                </div>
                <div>
                  <div className="text-[11px] font-black leading-none text-slate-950 sm:text-base">{timerDisplay}</div>
                  <div className="mt-0.5 text-[8px] font-semibold text-slate-500 sm:text-xs">LEFT</div>
                </div>
              </div>
            </div>

            <div className="text-center">
              <div className="mb-0.5 inline-flex items-center gap-1 text-[8px] font-semibold italic text-slate-900 sm:mb-2 sm:gap-2 sm:text-sm">
                <Sparkles className="h-2.5 w-2.5 fill-rose-400 text-rose-400 sm:h-3.5 sm:w-3.5" />
                <span>Make every study hour count</span>
                <Sparkles className="h-2.5 w-2.5 fill-rose-400 text-rose-400 sm:h-3.5 sm:w-3.5" />
              </div>
              <h2 className="text-xl font-black leading-none tracking-normal text-slate-950 sm:text-4xl lg:text-5xl">
                Study <span className="text-rose-500">Deals</span>
              </h2>
              <p className="mt-0.5 text-[9px] font-medium text-slate-500 sm:mt-2 sm:text-base">Everything you need to succeed</p>
              <div className="mx-auto mt-1 h-px w-16 rounded-full bg-rose-300 sm:mt-2 sm:h-0.5 sm:w-32" />
            </div>

            <div className="flex justify-end">
              <div className="relative flex min-h-9 w-full items-center gap-1.5 rounded-[12px] bg-yellow-300 px-1.5 shadow-[0_6px_14px_rgba(202,138,4,0.14)] ring-1 ring-yellow-400/50 sm:min-h-[58px] sm:max-w-[180px] sm:gap-2.5 sm:px-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow-400 shadow-inner ring-2 ring-yellow-200 sm:h-10 sm:w-10">
                  <Clock3 className="h-3.5 w-3.5 text-yellow-800 sm:h-5 sm:w-5" />
                </div>
                <div>
                  <div className="text-[9px] font-black leading-tight text-slate-950 sm:text-base">Limited offer</div>
                  <div className="mt-0.5 text-[8px] font-medium text-yellow-900 sm:text-sm">Hurry up!</div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-2 grid grid-cols-3 gap-1.5 sm:mt-3 sm:gap-2 md:gap-3 lg:mt-4">
            {dealCards.map((card, index) => {
              const cardTone = dealCardTones[card.tone as keyof typeof dealCardTones]

              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group relative min-h-[142px] overflow-hidden rounded-[10px] border border-slate-200 bg-white p-1.5 shadow-[0_5px_12px_rgba(15,23,42,0.07)] transition hover:-translate-y-1 hover:shadow-[0_14px_26px_rgba(15,23,42,0.12)] sm:min-h-[230px] sm:rounded-[14px] sm:p-3 md:min-h-[260px] lg:min-h-[290px]"
                  style={{ animation: `dealFloat 5.5s ease-in-out ${index * 0.25}s infinite` }}
                >
                  <div className={`absolute right-1.5 top-1.5 rounded-full px-1.5 py-0.5 text-[7px] font-black sm:right-2.5 sm:top-2.5 sm:px-2 sm:py-1 sm:text-[10px] md:text-xs ${cardTone.badge}`}>
                    {card.badge}
                  </div>

                  <div className="flex h-10 items-center justify-center sm:h-20 md:h-24 lg:h-32">
                    <img
                      src={card.image}
                      alt={`${card.title} offer`}
                      className="max-h-10 w-full object-contain drop-shadow-md transition duration-500 group-hover:scale-105 sm:max-h-20 md:max-h-24 lg:max-h-32"
                    />
                  </div>

                  <div className="mt-1 sm:mt-2">
                    <h3 className="truncate text-[12px] font-black leading-tight text-slate-950 sm:text-lg md:text-2xl">{card.title}</h3>
                    <p className="mt-0.5 text-[9px] font-medium text-slate-500 sm:text-xs md:text-base">{card.count}</p>
                    <div className={`mt-1 h-px w-full rounded-full sm:mt-2 ${cardTone.line}`} />
                    <p className="mt-1 line-clamp-2 text-[8px] leading-3 text-slate-600 sm:text-[11px] sm:leading-4 md:text-sm md:leading-5">{card.copy}</p>
                  </div>

                  <div className={`absolute z-10 bottom-1.5 left-1.5 right-1.5 flex items-center justify-between text-[10px] font-black sm:bottom-3 sm:left-3 sm:right-3 sm:text-sm md:text-lg ${cardTone.action}`}>
                    <span>Open</span>
                    <ArrowRight className="h-3 w-3 transition group-hover:translate-x-2 sm:h-4 sm:w-4 md:h-5 md:w-5" />
                  </div>

                  <div className={`absolute -bottom-7 left-[-10%] h-12 w-[120%] rounded-[50%] sm:-bottom-12 sm:h-20 ${cardTone.wave}`} />
                </Link>
              )
            })}
          </div>

          <div className="relative z-10 mt-2 grid grid-cols-[58px_1fr_82px] items-center gap-1.5 rounded-[10px] border border-rose-100 bg-rose-50/80 p-1.5 shadow-[0_5px_12px_rgba(15,23,42,0.05)] sm:mt-3 sm:grid-cols-[110px_1fr_150px] sm:gap-3 sm:rounded-[14px] sm:p-3 lg:grid-cols-[150px_1fr_180px]">
            <div className="flex items-center justify-center lg:justify-start">
              <img src="/study-deals/combo.png" alt="Recommended study combo" className="h-10 w-14 object-contain sm:h-16 sm:w-24 lg:h-24 lg:w-40" />
            </div>
            <div>
              <h3 className="text-[11px] font-black leading-tight text-slate-950 sm:text-base md:text-xl">Recommended combo</h3>
              <p className="mt-0.5 text-[8px] font-medium text-slate-600 sm:text-xs md:text-sm">Notes + assignment support</p>
              <div className="mt-1 flex flex-wrap gap-1 sm:mt-2 sm:gap-1.5 md:gap-2">
                {['Save time', 'Better results', 'Smart learning'].map((item) => (
                  <span key={item} className="inline-flex items-center gap-0.5 rounded-md bg-white px-1 py-0.5 text-[7px] font-semibold text-slate-700 shadow-sm sm:gap-1 sm:px-2 sm:py-1 sm:text-[10px] md:text-xs">
                    <CheckCircle2 className="h-2.5 w-2.5 fill-rose-100 text-rose-500 sm:h-3.5 sm:w-3.5" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex justify-end">
              <Link
                href={programmeCode ? `/assignments/${programmeCode.toLowerCase()}` : '/assignments'}
                className="inline-flex min-h-7 items-center gap-1 rounded-full bg-rose-500 px-2.5 text-[10px] font-black text-white shadow-[0_6px_14px_rgba(244,63,94,0.20)] transition hover:-translate-y-1 hover:bg-rose-600 sm:min-h-9 sm:px-4 sm:text-sm md:min-h-11 md:px-5 md:text-lg"
              >
                Save time
                <Sparkles className="h-3 w-3 fill-white sm:h-4 sm:w-4 md:h-5 md:w-5" />
              </Link>
            </div>
          </div>

          <div className="relative z-10 mt-2 flex items-center justify-between gap-1.5 rounded-[10px] border border-slate-100 bg-white/90 px-2 py-1.5 shadow-[0_5px_12px_rgba(15,23,42,0.05)] sm:mt-2.5 sm:gap-2 sm:rounded-[14px] sm:px-3 sm:py-2.5">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 sm:h-9 sm:w-9 sm:rounded-xl">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[9px] font-bold text-slate-700 sm:text-xs md:text-sm">Trusted by thousands of students</p>
                <button
                  onClick={handleChangeProgramme}
                  className="mt-0.5 inline-flex items-center gap-0.5 text-[8px] font-semibold text-blue-600 hover:text-blue-800 sm:gap-1 sm:text-[11px] md:text-xs"
                >
                  <RefreshCw className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  {programmeCode ? `Showing ${programmeCode}` : 'Choose programme'}
                </button>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
              <div className="hidden -space-x-2 sm:flex">
                {['A', 'S', 'R'].map((letter) => (
                  <span key={letter} className="flex h-5 w-5 items-center justify-center rounded-full border border-white bg-slate-200 text-[8px] font-black text-slate-700 shadow-sm sm:h-7 sm:w-7 sm:border-2 sm:text-[10px]">
                    {letter}
                  </span>
                ))}
              </div>
              <div className="flex text-yellow-400">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-3 w-3 fill-current sm:h-4 sm:w-4 md:h-5 md:w-5" />
                ))}
              </div>
              <div className="text-xs font-black text-slate-950 sm:text-base md:text-xl">4.8/5</div>
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="mx-auto mt-5 max-w-7xl">
          <div className="flex justify-center rounded-2xl bg-white py-8 shadow-sm">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          </div>
        </div>
      )}

      {!loading && displayedResources.length === 0 && programme && (
        <div className="mx-auto mt-5 max-w-7xl rounded-2xl border border-dashed border-slate-300 bg-white py-8 text-center text-sm text-slate-500 shadow-sm">
          <BookOpen className="mx-auto mb-2 h-8 w-8 text-slate-300" />
          No materials found for <span className="font-semibold">{programmeCode}</span> yet.
          <br />
          <Link href="/materials" className="mt-1 inline-block text-xs text-blue-600 hover:underline">
            Be the first to upload!
          </Link>
        </div>
      )}

      {!loading && displayedResources.length > 0 && (
        <div className="mx-auto mt-6 max-w-7xl">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-slate-950">Handpicked resources</h3>
              <p className="text-xs text-slate-500">Fresh picks based on your selected programme.</p>
            </div>
            <div className="hidden items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600 shadow-sm md:flex">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {programmeCode || 'IGNOU'}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {displayedResourceDetails.map((resource) => (
              <Link
                href={materialHref(resource)}
                key={resource.id}
                className="group rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
              >
                <div className="flex items-center space-x-3">
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {resource.thumbnail_url || resource.preview_url ? (
                      <img
                        src={resource.thumbnail_url || resource.preview_url || ''}
                        alt={resource.title}
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-blue-600">
                        <FileText className="h-6 w-6" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-start justify-between gap-2">
                      <h3 className="truncate text-sm font-semibold text-slate-900">{resource.title}</h3>
                      <span className={`ml-1 flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${getTypeBadgeClass(resource.material_type)}`}>
                        {getTypeLabel(resource.material_type)}
                      </span>
                    </div>
                    {resource.description && (
                      <p className="mb-1 line-clamp-2 text-xs text-slate-600">{resource.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      {resource.course_code && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                          {resource.course_code}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-blue-600">{formatPrice(resource.price_paise)}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        {(resource.rating ?? 0).toFixed(1)}
                        <span className="text-slate-400">({resource.review_count ?? 0})</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Download className="h-3 w-3" />
                        {(resource.download_count ?? 0).toLocaleString()} downloads
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {itemsToShow < allResources.length && (
            <div className="mb-6 mt-5 flex justify-center">
              <button
                onClick={() => setItemsToShow((prev) => prev + 4)}
                className="flex items-center gap-2 rounded-xl border-2 border-blue-600 px-6 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
              >
                Load more <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-2xl">
            <div className="mb-6 text-center">
              <div className="mb-4 inline-block rounded-full bg-blue-100 p-3">
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Welcome to IGNOU Portal</h2>
              <p className="mt-2 text-slate-600">Select your programme to get personalized resources</p>
            </div>

            <div className="relative mb-4">
              <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search programme..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="max-h-72 space-y-2 overflow-y-auto">
              {filteredProgrammes.length > 0 ? (
                filteredProgrammes.map((prog) => {
                  const code = extractProgrammeCode(prog.title)
                  return (
                    <button
                      key={prog.title}
                      onClick={() => handleSelectProgramme(prog)}
                      className="flex w-full items-center justify-between rounded-lg border border-slate-200 p-3 text-left font-medium text-slate-900 transition hover:border-blue-400 hover:bg-blue-50"
                    >
                      <span>{prog.title}</span>
                      {code !== prog.title && (
                        <span className="ml-2 flex-shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-400">
                          {code}
                        </span>
                      )}
                    </button>
                  )
                })
              ) : searchTerm.length > 0 ? (
                <p className="py-4 text-center text-slate-500">No programmes found</p>
              ) : (
                <p className="py-4 text-center text-sm text-slate-400">Type to search for your programme</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
