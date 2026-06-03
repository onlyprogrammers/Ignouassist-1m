'use client'

import Link from 'next/link'
import {
  BookOpen,
  Briefcase,
  CalendarDays,
  Download,
  Eye,
  FileText,
  Filter,
  GraduationCap,
  ShieldCheck,
  Star,
} from 'lucide-react'

export interface ShowcaseMaterial {
  id: string
  title: string
  description?: string | null
  material_type: string
  programme?: string | null
  course_code?: string | null
  semester?: string | null
  price_paise: number
  file_url?: string
  seller_name?: string | null
  thumbnail_url?: string | null
  preview_url?: string | null
  download_count?: number
  rating?: number
  review_count?: number
}

interface SemesterTab {
  label: string
  count: number
}

interface MaterialShowcaseProps {
  title: string
  subtitle?: string
  materials: ShowcaseMaterial[]
  getHref: (material: ShowcaseMaterial) => string
  semesterTabs?: SemesterTab[]
  activeSemester?: string
  onSemesterSelect?: (semester: string) => void
  onFilterClick?: () => void
  showFilter?: boolean
  viewAllHref?: string
  compact?: boolean
}

function typeLabel(type: string) {
  if (type === 'assignment') return 'Assignment'
  if (type === 'notes') return 'Notes'
  if (type === 'book') return 'Study Material'
  if (type === 'paper') return 'Previous Year Paper'
  return 'Material'
}

function typeTone(type: string) {
  switch (type) {
    case 'assignment':
      return 'bg-orange-50 text-orange-700'
    case 'notes':
      return 'bg-violet-50 text-violet-700'
    case 'book':
      return 'bg-blue-50 text-blue-700'
    case 'paper':
      return 'bg-emerald-50 text-emerald-700'
    default:
      return 'bg-slate-100 text-slate-700'
  }
}

function TypeIcon({ type, className }: { type: string; className?: string }) {
  const icons = {
    assignment: Briefcase,
    notes: FileText,
    book: BookOpen,
    paper: GraduationCap,
  }
  const Icon = icons[type as keyof typeof icons] || FileText
  return <Icon className={className} />
}

function formatPrice(pricePaise: number) {
  return pricePaise === 0 ? 'Free' : `Rs. ${pricePaise / 100}`
}

export default function MaterialShowcase({
  title,
  subtitle,
  materials,
  getHref,
  semesterTabs,
  activeSemester = 'all',
  onSemesterSelect,
  onFilterClick,
  showFilter = false,
  viewAllHref,
  compact = false,
}: MaterialShowcaseProps) {
  const visibleMaterials = materials.slice(0, compact ? 8 : 12)

  return (
    <section className="mx-auto max-w-7xl px-2 py-2.5 sm:px-4 sm:py-4 lg:py-5">
      {semesterTabs && semesterTabs.length > 0 && (
        <div className="mb-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-violet-600 sm:h-5 sm:w-5" />
              <h2 className="text-base font-black text-slate-950 sm:text-xl">Browse by Semester</h2>
            </div>
            {viewAllHref && (
              <Link
                href={viewAllHref}
                className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:text-blue-700 sm:inline-flex"
              >
                View All Semesters
                <Eye className="h-4 w-4" />
              </Link>
            )}
          </div>

          <div className="-mx-2 flex snap-x gap-2 overflow-x-auto px-2 pb-1 sm:gap-3">
            {semesterTabs.map((tab, index) => {
              const active = activeSemester === tab.label
              return (
                <button
                  key={tab.label}
                  onClick={() => onSemesterSelect?.(tab.label)}
                  className={`flex min-w-[118px] snap-start items-center gap-2 rounded-xl border px-2.5 py-2 text-left shadow-sm transition sm:min-w-[160px] sm:gap-3 sm:rounded-2xl sm:px-4 sm:py-3 ${
                    active
                      ? 'border-violet-300 bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-violet-200'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-violet-200 hover:shadow-md'
                  }`}
                >
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl ${active ? 'bg-white/20' : 'bg-violet-50 text-violet-600'}`}>
                    <CalendarDays className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <span>
                    <span className="block text-xs font-black sm:text-sm">{tab.label}</span>
                    <span className={`block text-[10px] sm:text-xs ${active ? 'text-white/85' : 'text-slate-500'}`}>
                      {tab.count} Materials
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white/90 p-2.5 shadow-[0_12px_34px_rgba(15,23,42,0.06)] sm:p-4">
        <div className="mb-2.5 flex items-start justify-between gap-3 sm:mb-4">
          <div>
            <h2 className="text-base font-black text-slate-950 sm:text-xl">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[11px] text-slate-500 sm:mt-1 sm:text-sm">{subtitle}</p>}
          </div>
          {showFilter && (
            <button
              onClick={onFilterClick}
              className="inline-flex items-center gap-1 rounded-lg border border-violet-100 bg-white px-2.5 py-1.5 text-[11px] font-bold text-violet-700 shadow-sm transition hover:bg-violet-50 sm:gap-1.5 sm:rounded-xl sm:px-3 sm:py-2 sm:text-xs"
            >
              <Filter className="h-4 w-4" />
              Filter
            </button>
          )}
        </div>

        <div className="-mx-2 flex snap-x gap-2.5 overflow-x-auto px-2 pb-2 sm:gap-3">
          {visibleMaterials.map((material) => (
            <Link
              href={getHref(material)}
              key={material.id}
              className="group flex min-h-[218px] min-w-[148px] snap-start flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg sm:min-h-[252px] sm:min-w-[190px] sm:rounded-2xl"
            >
              <div className="relative h-24 shrink-0 bg-slate-50 sm:h-32">
                {material.thumbnail_url || material.preview_url ? (
                  <img
                    src={material.thumbnail_url || material.preview_url || ''}
                    alt={material.title}
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
                    <TypeIcon type={material.material_type} className="h-7 w-7 text-blue-500 sm:h-8 sm:w-8" />
                  </div>
                )}
                <span className={`absolute right-1.5 top-1.5 rounded-md px-1.5 py-0.5 text-[8px] font-black sm:right-2 sm:top-2 sm:text-[9px] ${typeTone(material.material_type)}`}>
                  {typeLabel(material.material_type)}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-2 text-center sm:p-2.5">
                <h3 className="h-4 overflow-hidden text-[11px] font-black lowercase leading-tight text-slate-950 line-clamp-1 sm:text-xs">
                  {material.course_code || material.title}
                </h3>
                <p className="mt-0.5 h-8 overflow-hidden text-[9px] leading-3 text-slate-600 line-clamp-2 sm:text-[10px]">{material.title}</p>

                <div className="mt-1.5 flex min-h-5 justify-center gap-1 overflow-hidden sm:mt-2">
                  {material.course_code && (
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[8px] font-semibold text-slate-500 sm:text-[9px]">
                      {material.course_code}
                    </span>
                  )}
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[8px] font-semibold text-slate-500 sm:text-[9px]">
                    {formatPrice(material.price_paise)}
                  </span>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2 text-[9px] text-slate-500 sm:text-[10px]">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-amber-400" />
                    {(material.rating ?? 4.8).toFixed(1)}
                    <span className="text-slate-400">({material.review_count ?? 0})</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Download className="h-3 w-3" />
                    {(material.download_count ?? 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-center rounded-xl bg-slate-50 px-2 py-2 text-center text-[10px] font-medium text-slate-500 sm:text-xs">
          <ShieldCheck className="mr-1.5 h-4 w-4 text-blue-600 sm:h-5 sm:w-5" />
          100% Trusted Materials <span className="mx-2">•</span> Verified uploads <span className="mx-2">•</span> Updated regularly
        </div>
      </div>
    </section>
  )
}
