import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen, FileText, GraduationCap, PenTool, Search } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import ProductCard from "@/components/product-card"
import { SiteSearchBox } from "@/components/site-search-box"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { searchMaterialListings } from "@/lib/materials"
import { getAllProgrammes } from "@/lib/programmes"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

export const metadata: Metadata = {
  title: "Search IGNOU Materials - Notes, Assignments & Papers",
  description:
    "Search IGNOU Study Guide for assignments, notes, previous papers, programmes and course codes.",
  alternates: { canonical: "/search" },
  robots: { index: true, follow: true },
}

type SearchPageProps = {
  searchParams: Promise<{ q?: string; type?: string }>
}

type SearchType = "all" | "assignment" | "notes"
type SearchMaterial = Awaited<ReturnType<typeof searchMaterialListings>>[number]

type CourseMatch = {
  programmeCode: string
  programmeTitle: string
  courseCode: string
  courseTitle: string
  semester: string
}

function normalise(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

function slugFromProgramme(code: string) {
  return code.toLowerCase()
}

function matchesQuery(value: string, query: string) {
  const tokens = normalise(query).split(" ").filter(Boolean)
  const haystack = normalise(value)
  const compactHaystack = haystack.replace(/\s+/g, "")
  return tokens.length > 0 && tokens.every(token => haystack.includes(token) || compactHaystack.includes(token))
}

function getProgrammeMatches(query: string) {
  if (!query.trim()) return []

  return getAllProgrammes()
    .filter(programme => matchesQuery(`${programme.programme_code} ${programme.title}`, query))
    .slice(0, 12)
}

function getCourseMatches(query: string) {
  if (!query.trim()) return []

  const seen = new Set<string>()
  const matches: CourseMatch[] = []

  for (const programme of getAllProgrammes()) {
    for (const course of programme.courses) {
      const key = `${programme.programme_code}-${course.course_code}`
      if (seen.has(key)) continue

      if (matchesQuery(`${course.course_code} ${course.course_title} ${programme.programme_code} ${programme.title}`, query)) {
        seen.add(key)
        matches.push({
          programmeCode: programme.programme_code,
          programmeTitle: programme.title,
          courseCode: course.course_code,
          courseTitle: course.course_title,
          semester: course.semester,
        })
      }

      if (matches.length >= 24) return matches
    }
  }

  return matches
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "", type = "all" } = await searchParams
  const query = q.trim()
  const safeType: SearchType = type === "assignment" || type === "notes" ? type : "all"

  const [materials, programmes, courses] = await Promise.all([
    query ? searchMaterialListings(query, { materialType: safeType, limit: 80 }) : Promise.resolve([]),
    Promise.resolve(getProgrammeMatches(query)),
    Promise.resolve(getCourseMatches(query)),
  ])

  const assignments = materials.filter((item: SearchMaterial) => item.material_type === "assignment")
  const notes = materials.filter((item: SearchMaterial) => item.material_type === "notes")
  const totalResults = materials.length + programmes.length + courses.length

  const typeLinks = [
    { label: "All", href: `/search?q=${encodeURIComponent(query)}`, active: safeType === "all" },
    { label: "Assignments", href: `/search?q=${encodeURIComponent(query)}&type=assignment`, active: safeType === "assignment" },
    { label: "Notes", href: `/search?q=${encodeURIComponent(query)}&type=notes`, active: safeType === "notes" },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <SlidingNavbar />

      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-5 lg:py-7">
          <div className="flex items-center gap-3 mb-2">
            <Search className="h-6 w-6 lg:h-8 lg:w-8 text-blue-600" />
            <h1 className="text-xl lg:text-3xl font-bold text-gray-900">Search Results</h1>
          </div>
          <p className="text-sm lg:text-lg text-gray-600">
            {query
              ? `Found ${totalResults} result${totalResults !== 1 ? "s" : ""} for "${query}"`
              : "Search assignments, notes, programmes, and course codes in one place."}
          </p>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SiteSearchBox
              initialQuery={query}
              materialType={safeType}
              placeholder="Search assignments, notes, papers, programmes..."
              className="flex-1"
            />
            {query && (
              <div className="flex flex-wrap gap-2">
                {typeLinks.map(link => (
                  <Button
                    key={link.label}
                    asChild
                    variant={link.active ? "default" : "outline"}
                    size="sm"
                    className="h-9"
                  >
                    <Link href={link.href}>{link.label}</Link>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-5 lg:py-8">
        {!query ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
            <Search className="mx-auto mb-3 h-10 w-10 text-gray-300" />
            <h2 className="text-lg font-semibold text-gray-900">Start with a programme or course code</h2>
            <p className="mt-2 text-sm text-gray-600">
              Try BCA, MCS-011, Hindi, assignments, or any subject name.
            </p>
          </div>
        ) : totalResults === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
            <Search className="mx-auto mb-3 h-10 w-10 text-gray-300" />
            <h2 className="text-lg font-semibold text-gray-900">No results found</h2>
            <p className="mt-2 text-sm text-gray-600">
              Try a shorter course code, programme code, or subject keyword.
            </p>
          </div>
        ) : (
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-5 mb-5">
              <TabsTrigger value="all" className="text-xs lg:text-sm">
                All ({totalResults})
              </TabsTrigger>
              <TabsTrigger value="assignments" className="text-xs lg:text-sm">
                <PenTool className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                Assignments ({assignments.length})
              </TabsTrigger>
              <TabsTrigger value="notes" className="text-xs lg:text-sm">
                <BookOpen className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                Notes ({notes.length})
              </TabsTrigger>
              <TabsTrigger value="programmes" className="text-xs lg:text-sm">
                <GraduationCap className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                Programs ({programmes.length})
              </TabsTrigger>
              <TabsTrigger value="courses" className="text-xs lg:text-sm">
                <FileText className="h-3 w-3 lg:h-4 lg:w-4 mr-1" />
                Courses ({courses.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all">
              <div className="space-y-8">
                <MaterialSection title="Assignments" items={assignments} category="assignment" />
                <MaterialSection title="Study Notes" items={notes} category="note" />
                <ProgrammeSection programmes={programmes} />
                <CourseSection courses={courses} />
              </div>
            </TabsContent>

            <TabsContent value="assignments">
              <MaterialGrid items={assignments} category="assignment" />
            </TabsContent>

            <TabsContent value="notes">
              <MaterialGrid items={notes} category="note" />
            </TabsContent>

            <TabsContent value="programmes">
              <ProgrammeSection programmes={programmes} />
            </TabsContent>

            <TabsContent value="courses">
              <CourseSection courses={courses} />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  )
}

function MaterialSection({
  title,
  items,
  category,
}: {
  title: string
  items: Awaited<ReturnType<typeof searchMaterialListings>>
  category: "assignment" | "note"
}) {
  if (items.length === 0) return null

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-gray-900">{title}</h2>
      <MaterialGrid items={items} category={category} />
    </section>
  )
}

function MaterialGrid({
  items,
  category,
}: {
  items: Awaited<ReturnType<typeof searchMaterialListings>>
  category: "assignment" | "note"
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-gray-300 bg-white py-8 text-center text-sm text-gray-500">
        No items in this section.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
      {items.map((item: SearchMaterial) => (
        <ProductCard
          key={item.id}
          id={item.id}
          code={item.course_code || item.programme || "IGNOU"}
          title={item.title}
          program={(item.programme || "IGNOU").toUpperCase()}
          semester={item.semester || "All"}
          price={item.price_paise / 100}
          type={item.price_paise === 0 ? "free" : "premium"}
          rating={4.5}
          reviews={0}
          downloads={0}
          description={item.description || ""}
          image={materialThumbnailSrc(item) || "/placeholder.svg?height=200&width=300"}
          category={category}
          fileUrl={item.file_url}
        />
      ))}
    </div>
  )
}

function ProgrammeSection({ programmes }: { programmes: ReturnType<typeof getProgrammeMatches> }) {
  if (programmes.length === 0) return null

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-gray-900">Matching Programmes</h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {programmes.map(programme => (
          <Card key={programme.programme_code} className="bg-white">
            <CardContent className="p-4">
              <div className="mb-3 flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                  {programme.programme_code.slice(0, 4)}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">{programme.title}</h3>
                  <p className="mt-1 text-xs text-gray-500">{programme.courses.length} courses listed</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline" className="h-8 flex-1">
                  <Link href={`/assignments/${slugFromProgramme(programme.programme_code)}`}>Assignments</Link>
                </Button>
                <Button asChild size="sm" className="h-8 flex-1">
                  <Link href={`/notes/${slugFromProgramme(programme.programme_code)}`}>Notes</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

function CourseSection({ courses }: { courses: ReturnType<typeof getCourseMatches> }) {
  if (courses.length === 0) return null

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-gray-900">Matching Courses</h2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {courses.map(course => (
          <Card key={`${course.programmeCode}-${course.courseCode}`} className="bg-white">
            <CardContent className="p-4">
              <div className="mb-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-blue-50 px-2 py-1 font-medium text-blue-700">{course.courseCode}</span>
                <span className="rounded-md bg-gray-100 px-2 py-1 text-gray-600">{course.programmeCode}</span>
                {course.semester && (
                  <span className="rounded-md bg-green-50 px-2 py-1 text-green-700">{course.semester}</span>
                )}
              </div>
              <h3 className="text-sm font-semibold text-gray-900">{course.courseTitle}</h3>
              <p className="mt-1 text-xs text-gray-500 line-clamp-2">{course.programmeTitle}</p>
              <div className="mt-3 flex gap-2">
                <Button asChild size="sm" variant="outline" className="h-8 flex-1">
                  <Link href={`/search?q=${encodeURIComponent(course.courseCode)}&type=assignment`}>Assignments</Link>
                </Button>
                <Button asChild size="sm" className="h-8 flex-1">
                  <Link href={`/search?q=${encodeURIComponent(course.courseCode)}&type=notes`}>Notes</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
