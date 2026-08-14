"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import {
  CalendarDays, ChevronRight, FileText, Database,
  ShieldCheck, Download, Eye, ShoppingCart,
} from "lucide-react"
import { getMaterialPath } from "@/lib/seo"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface Subject {
  code: string
  name: string
}

interface Semester {
  id: string
  name: string
  subjects: Subject[]
}

interface ProgrammeData {
  code: string
  name: string
  semesters: Semester[]
}

export interface DbMaterialRow {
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
  seller_name?: string | null
  download_count?: number
  rating?: number
  review_count?: number
  access_type?: string
  subject?: string | null
}

interface Props {
  programmeData: ProgrammeData
  dbCounts: Record<string, number>
  programSlug: string
  /** Materials for the currently visible semester (loaded server-side for first sem, client-fetched for others) */
  initialMaterials?: DbMaterialRow[]
}

/* ─── Subject card (left-hand scrollable grid) ───────────────────────────── */
function SubjectCard({
  subject,
  count,
  onClick,
  active,
}: {
  subject: Subject
  count: number
  onClick: () => void
  active: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`group min-w-[120px] snap-start rounded-2xl border p-3 text-left shadow-sm transition hover:-translate-y-0.5 sm:min-w-[140px] ${
        active
          ? "border-violet-300 bg-violet-50 shadow-violet-100"
          : "border-slate-200 bg-white hover:border-blue-200 hover:shadow-md"
      }`}
    >
      {/* Icon area */}
      <div className={`mb-2 flex h-10 items-center justify-center rounded-xl ${active ? "bg-violet-100" : "bg-slate-50 group-hover:bg-blue-50"}`}>
        <FileText className={`h-5 w-5 ${active ? "text-violet-600" : "text-blue-400 group-hover:text-blue-500"}`} />
      </div>

      {/* Badge */}
      <div className="mb-1 flex justify-end">
        <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[8px] font-black uppercase tracking-wide text-orange-600">
          Assignment
        </span>
      </div>

      {/* Code */}
      <p className="text-center text-[10px] font-black uppercase text-slate-800">{subject.code}</p>
      {/* Name */}
      <p className="mt-0.5 line-clamp-2 text-center text-[9px] leading-tight text-slate-500">{subject.name}</p>

      {/* Footer */}
      <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-1.5">
        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-1.5 py-0.5 text-[8px] font-semibold text-slate-500">
          <Database className="h-2.5 w-2.5" />
          {count > 0 ? `${count} available` : "View"}
        </span>
        <ChevronRight className={`h-3 w-3 transition ${active ? "text-violet-500" : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-blue-500"}`} />
      </div>
    </button>
  )
}

/* ─── Material card (right-hand panel) ──────────────────────────────────── */
function MaterialCard({ material }: { material: DbMaterialRow }) {
  const isFree = material.price_paise === 0
  const href = getMaterialPath(material)
  const thumbnailSrc = materialThumbnailSrc(material)

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      {/* Thumbnail */}
      <Link href={href} className="relative block h-24 shrink-0 overflow-hidden bg-slate-50">
        {thumbnailSrc ? (
          <img
            src={thumbnailSrc}
            alt={material.title}
            className="h-full w-full object-cover object-top transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-50 to-blue-50">
            <FileText className="h-8 w-8 text-violet-300" />
          </div>
        )}
        {/* Type label */}
        <span className="absolute left-2 top-2 rounded-md bg-orange-500 px-1.5 py-0.5 text-[8px] font-black uppercase text-white leading-none">
          Assignment
        </span>
        {/* Price badge */}
        <span className={`absolute right-2 top-2 rounded-md px-1.5 py-0.5 text-[8px] font-black leading-none ${isFree ? "bg-green-500 text-white" : "bg-slate-900/80 text-white"}`}>
          {isFree ? "Free" : `₹${material.price_paise / 100}`}
        </span>
        {/* Color bar */}
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500" />
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col px-3 py-2 gap-1">
        {material.course_code && (
          <span className="text-[9px] font-black uppercase tracking-wide text-slate-400">{material.course_code}</span>
        )}
        <Link href={href}>
          <h3 className="line-clamp-2 text-[11px] font-bold leading-tight text-slate-900 group-hover:text-blue-600 transition-colors">
            {material.title}
          </h3>
        </Link>
        {material.seller_name && (
          <p className="text-[9px] text-slate-400">by {material.seller_name}</p>
        )}

        {/* Actions */}
        <div className="mt-auto flex items-center justify-between gap-1 border-t border-slate-100 pt-2">
          <span className="text-xs font-extrabold text-slate-900">
            {isFree ? "FREE" : `₹${material.price_paise / 100}`}
          </span>
          {isFree ? (
            <a
              href={`/api/materials/${material.id}/download`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-lg bg-green-500 px-2.5 py-1 text-[9px] font-bold text-white transition hover:bg-green-600"
            >
              <Download className="h-2.5 w-2.5" /> Get
            </a>
          ) : (
            <div className="flex items-center gap-1">
              <Link
                href={href}
                className="flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[9px] font-bold text-white transition hover:bg-blue-700"
              >
                <ShoppingCart className="h-2.5 w-2.5" /> Buy
              </Link>
              <Link
                href={href}
                className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-100 transition hover:bg-slate-200"
              >
                <Eye className="h-3 w-3 text-slate-500" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─── Main Client Component ──────────────────────────────────────────────── */
export default function AssignmentsProgramClient({
  programmeData,
  dbCounts,
  programSlug,
  initialMaterials = [],
}: Props) {
  const [activeSemesterId, setActiveSemesterId] = useState<string>(
    programmeData.semesters[0]?.id ?? ""
  )
  const [activeSubjectCode, setActiveSubjectCode] = useState<string | null>(null)
  const [materials, setMaterials] = useState<DbMaterialRow[]>(initialMaterials)
  const [loadingMaterials, setLoadingMaterials] = useState(false)
  const materialsRef = useRef<HTMLDivElement>(null)

  const selectedSemester =
    programmeData.semesters.find((s) => s.id === activeSemesterId) ??
    programmeData.semesters[0]

  const getSemesterCount = (sem: Semester) =>
    sem.subjects.reduce((sum, s) => sum + (dbCounts[s.code] ?? 0), 0)

  /* Fetch materials for a subject */
  async function selectSubject(code: string) {
    setActiveSubjectCode(code)
    setLoadingMaterials(true)
    try {
      const res = await fetch(
        `/api/materials?type=assignment&programme=${encodeURIComponent(programSlug.toUpperCase())}&status=approved&limit=20`
      )
      const data = await res.json()
      const all: DbMaterialRow[] = data.materials ?? []
      // Filter to this course code
      const filtered = all.filter(
        (m) => m.course_code?.toUpperCase() === code.toUpperCase()
      )
      setMaterials(filtered.length > 0 ? filtered : all)
    } catch {
      setMaterials([])
    } finally {
      setLoadingMaterials(false)
      // Scroll to materials panel on mobile
      setTimeout(() => {
        materialsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
      }, 100)
    }
  }

  /* Switch semester — load all materials for programme */
  async function switchSemester(id: string) {
    setActiveSemesterId(id)
    setActiveSubjectCode(null)
    setLoadingMaterials(true)
    try {
      const res = await fetch(
        `/api/materials?type=assignment&programme=${encodeURIComponent(programSlug.toUpperCase())}&status=approved&limit=20`
      )
      const data = await res.json()
      setMaterials(data.materials ?? [])
    } catch {
      setMaterials([])
    } finally {
      setLoadingMaterials(false)
    }
  }

  const displayedMaterials =
    activeSubjectCode
      ? materials.filter(
          (m) => !m.course_code || m.course_code.toUpperCase() === activeSubjectCode.toUpperCase()
        )
      : materials

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 lg:py-7">
      {/* ── Browse by Semester heading ── */}
      <div className="mb-3 flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-violet-600" />
        <h2 className="text-base font-black text-slate-950 lg:text-lg">Browse by Semester</h2>
      </div>

      {/* ── Semester tabs (horizontal scroll) ── */}
      <div className="-mx-3 mb-5 flex snap-x gap-3 overflow-x-auto px-3 pb-1 scrollbar-hide">
        {programmeData.semesters.map((sem) => {
          const active = activeSemesterId === sem.id
          const count = getSemesterCount(sem)
          return (
            <button
              key={sem.id}
              onClick={() => switchSemester(sem.id)}
              className={`flex min-w-[150px] snap-start items-center gap-3 rounded-2xl border px-4 py-3 text-left shadow-sm transition sm:min-w-[175px] ${
                active
                  ? "border-violet-300 bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-violet-200"
                  : "border-slate-200 bg-white text-slate-900 hover:border-violet-200 hover:shadow-md"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  active ? "bg-white/20" : "bg-violet-50 text-violet-600"
                }`}
              >
                <CalendarDays className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-sm font-black">{sem.name}</span>
                <span className={`block text-[11px] ${active ? "text-white/80" : "text-slate-500"}`}>
                  {count || sem.subjects.length} Materials
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* ── Main panel: subject cards + materials ── */}
      {selectedSemester && (
        <div className="rounded-[20px] border border-slate-200 bg-white/95 p-4 shadow-[0_16px_48px_rgba(15,23,42,0.07)] sm:p-5">
          {/* Panel header */}
          <div className="mb-4">
            <h3 className="text-base font-black text-slate-950 lg:text-lg">
              {selectedSemester.name} – Assignments
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Swipe to explore assignment subjects and available materials.
            </p>
          </div>

          {/* Subject cards row */}
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 sm:gap-4 scrollbar-hide">
            {selectedSemester.subjects.map((subject) => (
              <SubjectCard
                key={subject.code}
                subject={subject}
                count={dbCounts[subject.code] ?? 0}
                active={activeSubjectCode === subject.code}
                onClick={() => selectSubject(subject.code)}
              />
            ))}
          </div>

          {/* Materials panel */}
          <div ref={materialsRef} className="mt-4">
            {loadingMaterials ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-52 animate-pulse rounded-2xl bg-slate-100" />
                ))}
              </div>
            ) : displayedMaterials.length > 0 ? (
              <>
                {activeSubjectCode && (
                  <div className="mb-3 flex items-center gap-2">
                    <span className="rounded-full bg-violet-50 px-3 py-1 text-[11px] font-black text-violet-700 ring-1 ring-violet-100">
                      {activeSubjectCode}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {displayedMaterials.length} material{displayedMaterials.length !== 1 ? "s" : ""} found
                    </span>
                    <button
                      onClick={() => setActiveSubjectCode(null)}
                      className="ml-auto text-[10px] text-slate-400 hover:text-slate-600 transition"
                    >
                      Clear filter ×
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {displayedMaterials.slice(0, 10).map((m) => (
                    <MaterialCard key={m.id} material={m} />
                  ))}
                </div>
                {/* View all link */}
                {activeSubjectCode && (
                  <div className="mt-4 text-center">
                    <Link
                      href={`/assignments/${programSlug}/${programSlug}-${activeSemesterId}-${activeSubjectCode.toLowerCase()}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-600"
                    >
                      View all {activeSubjectCode} assignments
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-10 text-center">
                <FileText className="mb-2 h-8 w-8 text-slate-300" />
                <p className="text-sm font-semibold text-slate-500">
                  {activeSubjectCode
                    ? `No materials uploaded yet for ${activeSubjectCode}`
                    : "Select a subject above to see available assignments"}
                </p>
                {activeSubjectCode && (
                  <Link
                    href="/materials"
                    className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    Upload an assignment
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Footer trust bar */}
          <div className="mt-5 flex items-center justify-center rounded-xl bg-slate-50 px-3 py-2.5 text-center text-[10px] font-medium text-slate-500 sm:text-xs">
            <ShieldCheck className="mr-1.5 h-4 w-4 text-blue-600" />
            Verified assignment resources
            <span className="mx-2 text-slate-300">•</span>
            Organised by semester
            <span className="mx-2 text-slate-300">•</span>
            Updated regularly
          </div>
        </div>
      )}
    </div>
  )
}
