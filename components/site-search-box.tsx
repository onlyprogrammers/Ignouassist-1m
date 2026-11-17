"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { BookOpen, GraduationCap, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { matchesSearchQuery } from "@/lib/programme-search-utils"

type SiteSearchBoxProps = {
  initialQuery?: string
  materialType?: "all" | "assignment" | "notes"
  placeholder?: string
  buttonLabel?: string
  className?: string
  inputClassName?: string
  buttonClassName?: string
}

type ProgrammeEntry = {
  title: string
  programme_code: string
  courses?: Array<{ course_code: string; course_title: string }>
}

export function SiteSearchBox({
  initialQuery = "",
  materialType = "all",
  placeholder = "Search IGNOU materials, courses, programmes...",
  buttonLabel = "Search",
  className = "",
  inputClassName = "",
  buttonClassName = "",
}: SiteSearchBoxProps) {
  const [query, setQuery] = useState(initialQuery)
  const [programmes, setProgrammes] = useState<ProgrammeEntry[]>([])
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  useEffect(() => {
    fetch("/programmes_with_courses.json")
      .then(res => res.json())
      .then((data: ProgrammeEntry[]) => setProgrammes(Array.isArray(data) ? data : []))
      .catch(() => setProgrammes([]))
  }, [])

  const suggestions = useMemo(() => {
    const value = query.trim()
    if (value.length < 2) return []

    const matches: Array<{ label: string; detail: string; href: string; type: "programme" | "course" }> = []
    for (const programme of programmes) {
      if (matchesSearchQuery(`${programme.programme_code} ${programme.title}`, value)) {
        matches.push({
          label: programme.programme_code,
          detail: programme.title,
          href: `/search?q=${encodeURIComponent(programme.programme_code)}${materialType !== "all" ? `&type=${materialType}` : ""}`,
          type: "programme",
        })
      }

      for (const course of programme.courses || []) {
        if (
          matchesSearchQuery(
            `${course.course_code} ${course.course_title} ${programme.programme_code}`,
            value,
          )
        ) {
          matches.push({
            label: course.course_code,
            detail: `${course.course_title} • ${programme.programme_code}`,
            href: `/search?q=${encodeURIComponent(course.course_code)}${materialType !== "all" ? `&type=${materialType}` : ""}`,
            type: "course",
          })
        }
        if (matches.length >= 8) return matches
      }

      if (matches.length >= 8) return matches
    }
    return matches
  }, [materialType, programmes, query])

  return (
    <form action="/search" method="get" className={`flex w-full ${className}`}>
      {materialType !== "all" && <input type="hidden" name="type" value={materialType} />}
      <div className="relative min-w-0 flex-1 rounded-lg border border-slate-200 bg-white shadow-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          name="q"
          value={query}
          onChange={event => setQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 120)}
          placeholder={placeholder}
          autoComplete="off"
          className={`h-10 border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0 ${inputClassName}`}
        />
        {focused && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <p className="border-b border-slate-100 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              Programme catalogue
            </p>
            {suggestions.map(suggestion => (
              <Link
                key={`${suggestion.type}-${suggestion.label}-${suggestion.detail}`}
                href={suggestion.href}
                className="flex items-center gap-2 px-3 py-2.5 text-left transition hover:bg-blue-50"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  {suggestion.type === "course" ? (
                    <BookOpen className="h-4 w-4" />
                  ) : (
                    <GraduationCap className="h-4 w-4" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">{suggestion.label}</span>
                  <span className="block truncate text-xs text-slate-500">{suggestion.detail}</span>
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Button type="submit" className={`shrink-0 ${buttonClassName || "h-10 px-4"}`}>
        <Search className="mr-2 h-4 w-4" />
        {buttonLabel}
      </Button>
    </form>
  )
}
