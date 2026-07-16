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

      <div className="mb-8">
        <div className="text-center mb-4">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">{popularTitle}</h2>
          <p className="text-gray-600 text-lg">{popularDescription}</p>
        </div>

        {filteredPopular.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-6">
            {filteredPopular.map((program, idx) => (
              <Link key={program.code} href={`${basePath}/${program.slug}`}>
                <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-0 shadow-lg hover:scale-105">
                  <CardContent className="p-3 md:p-6 text-center">
                    <div
                      className={`w-12 h-12 md:w-16 md:h-16 ${cardColors[idx % cardColors.length].color} rounded-full flex items-center justify-center mx-auto mb-2 md:mb-4 group-hover:scale-110 transition-transform`}
                    >
                      <span className="text-white font-bold text-sm md:text-lg">{program.code}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-xs md:text-sm mb-1 md:mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {program.name}
                    </h3>
                    {(program.count ?? 0) > 0 && (
                      <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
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
        <div className="text-center mb-8">
          <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">{allTitle}</h2>
          <p className="text-gray-600 text-lg">{allDescription}</p>
        </div>

        {filteredOther.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 md:gap-4">
            {filteredOther.map((program) => (
              <Link key={program.code} href={`${basePath}/${program.slug}`}>
                <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-blue-100 transition-colors">
                      <span className="text-gray-600 font-semibold text-xs md:text-sm group-hover:text-blue-600">
                        {program.code}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900 text-xs line-clamp-2 group-hover:text-blue-600 transition-colors">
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
