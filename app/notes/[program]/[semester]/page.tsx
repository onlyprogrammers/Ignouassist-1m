import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, ArrowLeft, BookOpen } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import ProductCard from "@/components/product-card"
import Link from "next/link"
import { getMaterialListings } from "@/lib/materials"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

type MaterialRow = Awaited<ReturnType<typeof getMaterialListings>>[number]

function parseSlug(programSlug: string, semesterSlug: string) {
  let s = semesterSlug.startsWith(programSlug + '-')
    ? semesterSlug.slice(programSlug.length + 1)
    : semesterSlug

  const patterns = [
    /^(semester-\d+)/,
    /^(yearly-\d+)/,
    /^(half-yearly-\d+)/,
    /^(six-monlhly-\d+)/,
    /^(other)/,
  ]

  for (const pattern of patterns) {
    const match = s.match(pattern)
    if (match) {
      const semId = match[1]
      const semName = semId.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
      const subjectSlug = s.slice(semId.length).replace(/^-/, '')
      return { semesterName: semName, subjectCode: subjectSlug ? subjectSlug.toUpperCase() : null }
    }
  }

  return { semesterName: s.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), subjectCode: null }
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ program: string; semester: string }>
  searchParams: Promise<{ subject?: string }>
}): Promise<Metadata> {
  const { program, semester } = await params
  const { subject } = await searchParams
  const programName = program.toUpperCase()
  const { semesterName, subjectCode } = parseSlug(program, semester)
  const activeSubject = subject?.toUpperCase() || subjectCode
  const title = activeSubject
    ? `${programName} ${activeSubject} Notes - IGNOU ${semesterName}`
    : `${programName} ${semesterName} Notes - IGNOU`

  return {
    title,
    description: `Download ${title}. Browse IGNOU notes, study material PDFs and exam preparation resources.`,
    keywords: [title, `${programName} IGNOU notes`, activeSubject, "IGNOU notes PDF"].filter(Boolean) as string[],
    alternates: { canonical: `/notes/${program}/${semester}${activeSubject ? `?subject=${activeSubject}` : ''}` },
  }
}

export default async function SemesterNotesPage({
  params,
  searchParams,
}: {
  params: Promise<{ program: string; semester: string }>
  searchParams: Promise<{ subject?: string }>
}) {
  const { program: programSlug, semester: semesterSlug } = await params
  const { subject: subjectParam } = await searchParams

  const programName = programSlug.toUpperCase()
  const { semesterName, subjectCode: slugSubject } = parseSlug(programSlug, semesterSlug)
  const activeSubject = subjectParam?.toUpperCase() || slugSubject

  const allNotes = await getMaterialListings('notes', 'approved', programName)

  const semesterNotes = allNotes.filter((n: MaterialRow) => {
    const matchSem = n.semester ? n.semester === semesterName : true
    const matchSubject = activeSubject ? n.course_code?.toUpperCase() === activeSubject : true
    return matchSem && matchSubject
  })

  const uniqueSubjects = [...new Set(
    allNotes.filter((n: MaterialRow) => n.semester === semesterName).map((n: MaterialRow) => n.course_code).filter(Boolean)
  )] as string[]

  const freeCount = semesterNotes.filter((n: MaterialRow) => n.price_paise === 0).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />

      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 lg:py-6">
          <div className="flex items-center gap-2 mb-3 text-sm">
            <Link href="/notes" className="text-blue-600 hover:text-blue-800">Notes</Link>
            <span className="text-gray-400">/</span>
            <Link href={`/notes/${programSlug}`} className="text-blue-600 hover:text-blue-800">{programName}</Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">{semesterName}</span>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl lg:text-3xl font-bold text-gray-900">
                {programName} - {semesterName} Notes
              </h1>
              {activeSubject && (
                <p className="text-sm lg:text-base text-blue-600 font-medium">
                  Showing {semesterNotes.length} notes for: {activeSubject}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm lg:text-lg text-gray-600">
            {activeSubject
              ? `Notes available for ${activeSubject} subject`
              : `All notes for ${semesterName}`}
          </p>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input placeholder="Search notes..." className="pl-10 h-10 border-gray-300 focus:border-blue-500" />
              </div>
            </div>
            <div className="flex gap-2">
              <Select defaultValue={activeSubject || 'all'}>
                <SelectTrigger className="w-32 h-10">
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subjects</SelectItem>
                  {uniqueSubjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-24 h-10">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="h-10 px-4 bg-transparent">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4 py-3">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-center mobflex">
            <div>
              <div className="text-2xl lg:text-3xl font-bold mb-1">{semesterNotes.length}</div>
              <div className="text-sm text-blue-100">Notes</div>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold mb-1">{freeCount}</div>
              <div className="text-sm text-blue-100">Free</div>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold mb-1">{uniqueSubjects.length}</div>
              <div className="text-sm text-blue-100">Subjects</div>
            </div>
          </div>
        </div>
      </div>

      {activeSubject && (
        <div className="bg-blue-50 border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {activeSubject.replace(/[^A-Z]/g, '').slice(0, 2)}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{activeSubject}</h3>
                  <p className="text-sm text-gray-600">{semesterNotes.length} notes available</p>
                </div>
              </div>
              <Link href={`/notes/${programSlug}`}>
                <Button variant="outline" size="sm">View All Subjects</Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6 lg:py-8">
        {semesterNotes.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
            {semesterNotes.map((note: MaterialRow) => (
              <ProductCard
                key={note.id}
                id={note.id}
                code={note.course_code || 'IGNOU'}
                title={note.title}
                program={(note.programme || programName).toUpperCase()}
                semester={
                  (note.semester ?? semesterName)
                    .replace(/^(Semester|Yearly|Half\s*Yearly|Six\s*Monlhly)\s*/i, '')
                    .trim() || semesterName
                }
                price={note.price_paise / 100}
                type={note.price_paise === 0 ? 'free' : 'premium'}
                rating={4.5}
                reviews={0}
                downloads={0}
                description={note.description || ''}
                image={materialThumbnailSrc(note) || "/placeholder.svg?height=200&width=300"}
                category="note"
                fileUrl={note.file_url}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notes found</h3>
            <p className="text-gray-600 mb-6">
              {activeSubject
                ? `No notes available for ${activeSubject} yet.`
                : `No notes available for ${semesterName} yet.`}
            </p>
            <Link href={`/notes/${programSlug}`}>
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Semester Selection
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
