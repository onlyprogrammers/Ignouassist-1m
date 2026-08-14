"use client"

import { FormEvent, useMemo, useState } from "react"
import Link from "next/link"
import { Search, Star } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export type ProgramDirectoryItem = {
  code: string
  name: string
  slug: string
  count?: number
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

function normalise(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

function matchesProgram(program: ProgramDirectoryItem, query: string) {
  if (!query) return true
  const haystack = normalise(`${program.code} ${program.name} ${program.slug}`)
  return normalise(query)
    .split(" ")
    .filter(Boolean)
    .every(token => haystack.includes(token))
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

  const filteredPopular = useMemo(
    () => popularPrograms.filter(program => matchesProgram(program, query)),
    [popularPrograms, query]
  )
  const filteredOther = useMemo(
    () => otherPrograms.filter(program => matchesProgram(program, query)),
    [otherPrograms, query]
  )
  const totalMatches = filteredPopular.length + filteredOther.length

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const trimmed = query.trim()
    if (!trimmed) return

    const exactMatch = [...popularPrograms, ...otherPrograms].find(program => {
      const code = program.code.toLowerCase()
      const slug = program.slug.toLowerCase()
      const q = trimmed.toLowerCase()
      return q === code || q === slug || q === program.name.toLowerCase()
    })

    if (exactMatch) {
      event.preventDefault()
      window.location.href = `${basePath}/${exactMatch.slug}`
      return
    }
  }

  return (
    <>
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <form action="/search" method="get" onSubmit={handleSubmit} className="mx-auto flex max-w-2xl gap-2">
            <input type="hidden" name="type" value={materialType} />
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                name="q"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={placeholder}
                className="h-12 pl-12 text-base border-gray-300 focus:border-blue-500"
              />
            </div>
            <Button type="submit" className="h-12 shrink-0 px-4">
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
          </form>
          {query.trim() && (
            <p className="mt-2 text-center text-sm text-gray-500">
              {totalMatches > 0
                ? `${totalMatches} program${totalMatches !== 1 ? "s" : ""} matched. Press Search to see all matching materials.`
                : "No programme matched here. Press Search to check materials and course codes."}
            </p>
          )}
        </div>
      </div>

      <div className="mb-6">
        <div className="mb-3 text-center">
          <h2 className="text-lg font-black text-gray-900 lg:text-2xl">{popularTitle}</h2>
          <p className="mt-1 text-sm text-gray-600">{popularDescription}</p>
        </div>

        {filteredPopular.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
            {filteredPopular.map((program, idx) => (
              <Link key={program.code} href={`${basePath}/${program.slug}`} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300">
                <Card className="group h-full cursor-pointer border-slate-200 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <CardContent className="p-2.5 text-center md:p-4">
                    <div
                      className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg md:h-12 md:w-12 ${cardColors[idx % cardColors.length].color} transition-transform group-hover:scale-105`}
                    >
                      <span className="text-[10px] font-bold text-white md:text-sm">{program.code}</span>
                    </div>
                    <h3 className="mb-1 line-clamp-2 text-[10px] font-bold leading-tight text-gray-900 transition-colors group-hover:text-blue-600 md:text-xs">
                      {program.name}
                    </h3>
                    {(program.count ?? 0) > 0 && (
                      <div className="flex items-center justify-center gap-1 text-[9px] text-gray-500 md:text-xs">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{program.count} {countLabel}</span>
                      </div>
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
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 md:gap-3">
            {filteredOther.map((program) => (
              <Link key={program.code} href={`${basePath}/${program.slug}`} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300">
                <Card className="group h-full cursor-pointer border-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <CardContent className="p-2.5 text-center md:p-3">
                    <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 transition-colors group-hover:bg-blue-100 md:h-10 md:w-10">
                      <span className="text-[10px] font-semibold text-gray-600 group-hover:text-blue-600 md:text-xs">
                        {program.code}
                      </span>
                    </div>
                    <h3 className="line-clamp-2 text-[10px] font-medium leading-tight text-gray-900 transition-colors group-hover:text-blue-600 md:text-xs">
                      {program.name}
                    </h3>
                    {(program.count ?? 0) > 0 && (
                      <p className="text-xs text-green-600 mt-1">{program.count} in DB</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-gray-300 bg-white py-8 text-center text-sm text-gray-500">
            No programmes match your search. Use the Search button to search uploaded materials too.
          </p>
        )}
      </div>
    </>
  )
}
