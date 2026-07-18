'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  GraduationCap,
  Laptop,
  Layers3,
  Microscope,
  Wrench,
  Zap,
} from 'lucide-react'
import MaterialShowcase, { type ShowcaseMaterial } from '@/components/material-showcase'
import { getMaterialPath } from '@/lib/seo'

const programs = [
  {
    name: 'B.Tech',
    slug: 'btech',
    subtitle: 'Engineering',
    icon: Zap,
    color: 'from-blue-500 to-cyan-500',
    soft: 'bg-blue-50 text-blue-700 ring-blue-100',
  },
  {
    name: 'MBA',
    slug: 'mba',
    subtitle: 'Management',
    icon: BriefcaseBusiness,
    color: 'from-emerald-500 to-green-500',
    soft: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  },
  {
    name: 'BCA',
    slug: 'bca',
    subtitle: 'Computer apps',
    icon: Laptop,
    color: 'from-violet-500 to-purple-500',
    soft: 'bg-violet-50 text-violet-700 ring-violet-100',
  },
  {
    name: 'BA',
    slug: 'ba',
    subtitle: 'Arts',
    icon: BookOpen,
    color: 'from-pink-500 to-rose-500',
    soft: 'bg-pink-50 text-pink-700 ring-pink-100',
  },
  {
    name: 'B.Sc',
    slug: 'bsc',
    subtitle: 'Science',
    icon: Microscope,
    color: 'from-orange-500 to-amber-500',
    soft: 'bg-orange-50 text-orange-700 ring-orange-100',
  },
  {
    name: 'M.Tech',
    slug: 'mtech',
    subtitle: 'Advanced tech',
    icon: Wrench,
    color: 'from-red-500 to-rose-500',
    soft: 'bg-red-50 text-red-700 ring-red-100',
  },
  {
    name: 'MA',
    slug: 'ma',
    subtitle: 'Postgraduate',
    icon: GraduationCap,
    color: 'from-indigo-500 to-blue-500',
    soft: 'bg-indigo-50 text-indigo-700 ring-indigo-100',
  },
]

export default function BrowseMaterials() {
  const [materials, setMaterials] = useState<ShowcaseMaterial[]>([])

  useEffect(() => {
    let alive = true

    fetch('/api/materials?status=approved&sort=created_at&limit=12&light=true')
      .then((response) => response.ok ? response.json() : { materials: [] })
      .then((data) => {
        if (alive) setMaterials(Array.isArray(data.materials) ? data.materials : [])
      })
      .catch(() => {
        if (alive) setMaterials([])
      })

    return () => {
      alive = false
    }
  }, [])

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-blue-50/40 px-2 py-3 sm:px-4 sm:py-5 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-2.5 flex items-end justify-between gap-3 sm:mb-4">
          <div>
            <div className="mb-1 inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-700 ring-1 ring-blue-100 sm:px-2.5 sm:py-1 sm:text-[11px]">
              Program library
            </div>
            <h2 className="text-lg font-black tracking-tight text-slate-950 sm:text-3xl">
              Browse <span className="text-blue-600">Resources</span>
            </h2>
            <p className="mt-0.5 max-w-xl text-xs leading-5 text-slate-600 sm:mt-1 sm:text-base sm:leading-6">
              Pick your IGNOU program and open assignments, notes, books, and papers in one place.
            </p>
          </div>

          <Link
            href="/browse"
            className="hidden items-center gap-1.5 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:inline-flex"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="-mx-2 flex snap-x gap-2 overflow-x-auto px-2 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {programs.map((program) => (
            <Link
              key={program.slug}
              href={`/browse/${program.slug}`}
              className="group w-[132px] shrink-0 snap-start rounded-xl border border-slate-200 bg-white p-2 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl sm:w-auto sm:rounded-2xl sm:p-3"
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${program.color} text-white shadow-md shadow-slate-200 transition group-hover:scale-105 sm:h-12 sm:w-12 sm:rounded-2xl sm:shadow-lg`}>
                  <program.icon className="h-[18px] w-[18px] sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-xs font-black text-slate-950 sm:text-base">{program.name}</h3>
                  <p className="truncate text-[10px] font-medium text-slate-500 sm:text-xs">{program.subtitle}</p>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between sm:mt-3">
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ring-1 sm:px-2.5 sm:py-1 sm:text-[11px] ${program.soft}`}>
                  Browse program
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600 sm:h-4 sm:w-4" />
              </div>
            </Link>
          ))}

          <Link
            href="/browse"
            className="group w-[132px] shrink-0 snap-start rounded-xl border border-dashed border-slate-300 bg-white/80 p-2 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:bg-white hover:shadow-xl sm:w-auto sm:rounded-2xl sm:p-3"
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-md shadow-slate-200 transition group-hover:scale-105 sm:h-12 sm:w-12 sm:rounded-2xl sm:shadow-lg">
                <Layers3 className="h-[18px] w-[18px] sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-xs font-black text-slate-950 sm:text-base">Other Programs</h3>
                <p className="truncate text-[10px] font-medium text-slate-500 sm:text-xs">All IGNOU courses</p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between sm:mt-3">
              <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[9px] font-bold text-slate-700 ring-1 ring-slate-100 sm:px-2.5 sm:py-1 sm:text-[11px]">
                Explore all
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600 sm:h-4 sm:w-4" />
            </div>
          </Link>
        </div>

        <div className="mt-1.5 flex items-center justify-between px-1 sm:hidden">
          <span className="text-[10px] font-semibold text-slate-400">Swipe programs</span>
          <Link
            href="/browse"
            className="inline-flex items-center gap-1 rounded-full bg-blue-600 px-3 py-1.5 text-[10px] font-bold text-white shadow-md shadow-blue-200"
          >
            View all
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {materials.length > 0 && (
          <div className="mt-3 sm:mt-5">
            <MaterialShowcase
              title="Latest Materials"
              subtitle="Freshly published PDFs from the marketplace."
              materials={materials}
              getHref={(material) => getMaterialPath(material)}
              viewAllHref="/materials"
              compact
            />
          </div>
        )}
      </div>
    </section>
  )
}
