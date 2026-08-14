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

const SEMESTER_IDS = [
  'semester-1', 'semester-2', 'semester-3', 'semester-4',
  'semester-5', 'semester-6', 'semester-7', 'semester-8',
  'yearly-1', 'yearly-2', 'yearly-3', 'yearly-4',
  'half-yearly-1', 'half-yearly-2',
  'six-monlhly-1', 'six-monlhly-2',
  'other',
]

function parseSemesterSlug(program: string, semesterSlug: string) {
  const withoutProg = semesterSlug.startsWith(`${program}-`)
    ? semesterSlug.slice(program.length + 1)
    : semesterSlug
  for (const sid of SEMESTER_IDS) {
    if (withoutProg.startsWith(`${sid}-`)) {
      return {
        semesterId: sid,
        courseCode: withoutProg.slice(sid.length + 1).toUpperCase(),
      }
    }
  }
  return { semesterId: 'other', courseCode: withoutProg.toUpperCase() }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ program: string; semester: string }>
}): Promise<Metadata> {
  const { program, semester } = await params
  const programName = program.toUpperCase()
  const { semesterId, courseCode } = parseSemesterSlug(program, semester)
  const semesterLabel = semesterId
    .replace(/-(\d+)$/, ' $1')
    .replace(/^./, c => c.toUpperCase())
  const title = courseCode
    ? `${programName} ${courseCode} Solved Assignment - IGNOU ${semesterLabel}`
    : `${programName} ${semesterLabel} IGNOU Assignments`

  return {
    title,
    description: `Download ${title}. Browse solved assignment PDFs, course-wise answers and IGNOU assignment resources.`,
    keywords: [title, `${programName} IGNOU assignment`, courseCode, "IGNOU solved assignment"].filter(Boolean) as string[],
    alternates: { canonical: `/assignments/${program}/${semester}` },
  }
}

export default async function SemesterAssignmentsPage({
  params,
}: {
  params: Promise<{ program: string; semester: string }>
}) {
  const { program: programSlug, semester: semesterSlug } = await params
  const programName = programSlug.toUpperCase()
  const { semesterId, courseCode } = parseSemesterSlug(programSlug, semesterSlug)

  const semesterLabel = semesterId
    .replace(/-(\d+)$/, ' $1')
    .replace(/^./, c => c.toUpperCase())

  const dbAssignments = await getMaterialListings('assignment', 'approved', programName, undefined, courseCode || undefined)

  const uniqueSubjects = [...new Set(dbAssignments.map((a: MaterialRow) => a.course_code).filter(Boolean))] as string[]
  const freeCount = dbAssignments.filter((a: MaterialRow) => a.price_paise === 0).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />

      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4 lg:py-6">
          <div className="flex items-center gap-2 mb-3 text-sm">
            <Link href="/assignments" className="text-blue-600 hover:text-blue-800">
              Assignments
            </Link>
            <span className="text-gray-400">/</span>
            <Link href={`/assignments/${programSlug}`} className="text-blue-600 hover:text-blue-800">
              {programName}
            </Link>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600 capitalize">{semesterLabel}</span>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl lg:text-3xl font-bold text-gray-900 capitalize">
                {programName} - {semesterLabel} Assignments
              </h1>
              {courseCode && (
                <p className="text-sm lg:text-base text-blue-600 font-medium">
                  Showing {dbAssignments.length} assignment{dbAssignments.length !== 1 ? 's' : ''} for: {courseCode}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm lg:text-lg text-gray-600">
            {courseCode
              ? `Multiple assignment solutions available for ${courseCode} subject`
              : `All assignments for ${semesterLabel} semester`}
          </p>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search assignments..."
                  className="pl-10 h-10 border-gray-300 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select>
                <SelectTrigger className="w-32 h-10">
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subjects</SelectItem>
                  {uniqueSubjects.map((subject: string) => (
                    <SelectItem key={subject!} value={subject!}>
                      {subject}
                    </SelectItem>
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
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 text-center mobflex">
            <div>
              <div className="text-2xl lg:text-3xl font-bold mb-1">{dbAssignments.length}</div>
              <div className="text-sm text-blue-100">Assignments</div>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold mb-1">{freeCount}</div>
              <div className="text-sm text-blue-100">Free</div>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold mb-1">4.7</div>
              <div className="text-sm text-blue-100">Avg Rating</div>
            </div>
            <div>
              <div className="text-2xl lg:text-3xl font-bold mb-1">{dbAssignments.length}+</div>
              <div className="text-sm text-blue-100">Downloads</div>
            </div>
          </div>
        </div>
      </div>

      {courseCode && (
        <div className="bg-blue-50 border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {courseCode.split('-')[1] ?? courseCode.slice(0, 3)}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{courseCode}</h3>
                  <p className="text-sm text-gray-600">
                    {dbAssignments.length} different assignment solution{dbAssignments.length !== 1 ? 's' : ''} available
                  </p>
                </div>
              </div>
              <Link href={`/assignments/${programSlug}`}>
                <Button variant="outline" size="sm">
                  View All Subjects
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6 lg:py-8">
        {dbAssignments.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
              {dbAssignments.map((assignment: MaterialRow) => (
              <ProductCard
                key={assignment.id}
                id={assignment.id}
                code={assignment.course_code ?? courseCode ?? ''}
                title={assignment.title}
                program={(assignment.programme ?? programName).toUpperCase()}
                semester={
                  (assignment.semester ?? semesterLabel)
                    .replace(/^(Semester|Yearly|Half\s*Yearly|Six\s*Monlhly)\s*/i, '')
                    .trim() || semesterLabel
                }
                price={assignment.price_paise / 100}
                type={assignment.price_paise === 0 ? 'free' : 'premium'}
                rating={4.5}
                reviews={0}
                downloads={0}
                description={assignment.description ?? ''}
                image={materialThumbnailSrc(assignment) || '/placeholder.svg'}
                category="assignment"
                fileUrl={assignment.file_url}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
            <p className="text-gray-600 mb-6">
              {courseCode
                ? `No assignments available for ${courseCode} yet.`
                : `No assignments available for ${semesterLabel} yet.`}
            </p>
            <Link href={`/assignments/${programSlug}`}>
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
