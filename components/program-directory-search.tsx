"use client"

import { FormEvent, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { BookOpen, Search, Star } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { ProgrammeDirectoryItem } from "@/lib/programme-directory"
import { matchesSearchQuery } from "@/lib/programme-search-utils"

export type ProgramDirectoryItem = ProgrammeDirectoryItem

type ProgrammeJsonEntry = {
  title: string
  programme_code: string
  courses?: Array<{ course_code: string; course_title: string }>
}

type ProgramDirectorySearchProps = {
  popularPrograms: ProgramDirectoryItem[]
  otherPrograms: ProgramDirectoryItem[]
  materialType: "assignment" | "notes"
  basePath: "/assignments" | "/notes"
  placeholder: string
  popularTitle: string
  popularDescription: string
  allTitle: string
  allDescription: string
  countLabel: string
  cardColors: { color: string }[]
}

function matchesProgram(program: ProgramDirectoryItem, query: string) {
  if (!query) return true
  return matchesSearchQuery(`${program.code} ${program.name} ${program.slug}`, query)
}

export function ProgramDirectorySearch({
  popularPrograms,
  otherPrograms,
  materialType,
  basePath,
  placeholder,
  popularTitle,
  popularDescription,
  allTitle,
  allDescription,
  countLabel,
  cardColors,
}: ProgramDirectorySearchProps) {
  const [query, setQuery] = useState("")
  const [catalogue, setCatalogue] = useState<ProgrammeJsonEntry[]>([])

  useEffect(() => {
    fetch("/programmes_with_courses.json")
      .then(res => res.json())
      .then((data: ProgrammeJsonEntry[]) => setCatalogue(Array.isArray(data) ? data : []))
      .catch(() => setCatalogue([]))
  }, [])

  const filteredPopular = useMemo(
    () => popularPrograms.filter(program => matchesProgram(program, query)),
    [popularPrograms, query],
  )
  const filteredOther = useMemo(
    () => otherPrograms.filter(program => matchesProgram(program, query)),
    [otherPrograms, query],
  )

  const courseMatches = useMemo(() => {
    const value = query.trim()
    if (value.length < 2) return []

    const matches: Array<{ courseCode: string; courseTitle: string; programmeCode: string }> = []
    for (const programme of catalogue) {
      for (const course of programme.courses || []) {
        if (
          matchesSearchQuery(
            `${course.course_code} ${course.course_title} ${programme.programme_code} ${programme.title}`,
            value,
          )
        ) {
          matches.push({
            courseCode: course.course_code,
            courseTitle: course.course_title,
            programmeCode: programme.programme_code,
          })
        }
        if (matches.length >= 6) return matches
      }
    }
    return matches
  }, [catalogue, query])

  const totalMatches = filteredPopular.length + filteredOther.length

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const trimmed = query.trim()
    if (!trimmed) return

    const exactCourse = courseMatches.find(
      course => course.courseCode.toLowerCase() === trimmed.toLowerCase(),
    )
    if (exactCourse) {
      event.preventDefault()
      window.location.href = `/search?q=${encodeURIComponent(exactCourse.courseCode)}&type=${materialType}`
      return
    }

    const exactMatch = [...popularPrograms, ...otherPrograms].find(program => {
      const code = program.code.toLowerCase()
      const slug = program.slug.toLowerCase()
      const q = trimmed.toLowerCase()
      return q === code || q === slug || q === program.name.toLowerCase()
    })

    if (exactMatch) {
      event.preventDefault()
      window.location.href = `${basePath}/${exactMatch.slug}`
    }
  }

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 lg:px-6">
          <form action="/search" method="get" onSubmit={handleSubmit} className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row">
            <input type="hidden" name="type" value={materialType} />
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                name="q"
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder={placeholder}
                autoComplete="off"
                className="h-12 border-slate-200 pl-11 text-base focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <Button type="submit" className="h-12 shrink-0 px-6">
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
          </form>

          {query.trim() && (
            <p className="mx-auto mt-3 max-w-3xl text-center text-sm text-slate-500">
              {totalMatches > 0
                ? `${totalMatches} programme${totalMatches !== 1 ? "s" : ""} matched locally. Press Search for database materials and course results.`
                : "No programme matched here. Press Search to query uploaded materials and the full course catalogue."}
            </p>
          )}

          {courseMatches.length > 0 && (
            <div className="mx-auto mt-3 max-w-3xl overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              {courseMatches.map(course => (
                <Link
                  key={`${course.programmeCode}-${course.courseCode}`}
                  href={`/search?q=${encodeURIComponent(course.courseCode)}&type=${materialType}`}
                  className="flex items-center gap-3 border-b border-slate-200 px-3 py-2.5 last:border-b-0 transition hover:bg-white"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 text-left">
                    <span className="block truncate text-sm font-semibold text-slate-900">{course.courseCode}</span>
                    <span className="block truncate text-xs text-slate-500">
                      {course.courseTitle} · {course.programmeCode}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mb-6 mt-8">
        <div className="mb-3 text-center">
          <h2 className="text-lg font-black text-gray-900 lg:text-2xl">{popularTitle}</h2>
          <p className="mt-1 text-sm text-gray-600">{popularDescription}</p>
        </div>

        {filteredPopular.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
            {filteredPopular.map((program, idx) => (
              <Link key={program.code} href={`${basePath}/${program.slug}`} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300">
                <Card className="group h-full cursor-pointer border-slate-200 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <CardContent className="p-2.5 text-center md:p-4">
                    <div
                      className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg md:h-12 md:w-12 ${cardColors[idx % cardColors.length].color} transition-transform group-hover:scale-105`}
                    >
                      <span className="text-[10px] font-bold text-white md:text-sm">{program.code.slice(0, 6)}</span>
                    </div>
                    <h3 className="mb-1 line-clamp-2 text-[10px] font-bold leading-tight text-gray-900 transition-colors group-hover:text-blue-600 md:text-xs">
                      {program.name}
                    </h3>
                    {(program.count ?? 0) > 0 ? (
                      <div className="flex items-center justify-center gap-1 text-[9px] text-gray-500 md:text-xs">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>
                          {program.count} {countLabel}
                        </span>
                      </div>
                    ) : (
                      <p className="text-[9px] text-slate-400 md:text-xs">{program.courseCount} courses listed</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-gray-300 bg-white py-8 text-center text-sm text-gray-500">
            No popular programmes match your search.
          </p>
        )}
      </div>

      <div>
        <div className="mb-4 text-center">
          <h2 className="text-lg font-black text-gray-900 lg:text-2xl">{allTitle}</h2>
          <p className="mt-1 text-sm text-gray-600">{allDescription}</p>
        </div>

        {filteredOther.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 md:gap-3">
            {filteredOther.map(program => (
              <Link key={program.code} href={`${basePath}/${program.slug}`} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300">
                <Card className="group h-full cursor-pointer border-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <CardContent className="p-2.5 text-center md:p-3">
                    <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 transition-colors group-hover:bg-blue-100 md:h-10 md:w-10">
                      <span className="text-[10px] font-semibold text-gray-600 group-hover:text-blue-600 md:text-xs">
                        {program.code.slice(0, 6)}
                      </span>
                    </div>
                    <h3 className="line-clamp-2 text-[10px] font-medium leading-tight text-gray-900 transition-colors group-hover:text-blue-600 md:text-xs">
                      {program.name}
                    </h3>
                    {(program.count ?? 0) > 0 ? (
                      <p className="mt-1 text-[10px] text-green-600 md:text-xs">
                        {program.count} {countLabel}
                      </p>
                    ) : (
                      <p className="mt-1 text-[10px] text-slate-400 md:text-xs">{program.courseCount} courses</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-gray-300 bg-white py-8 text-center text-sm text-gray-500">
            No programmes match your search. Use Search to find materials and course codes in the database.
          </p>
        )}
      </div>
    </>
  )
}
