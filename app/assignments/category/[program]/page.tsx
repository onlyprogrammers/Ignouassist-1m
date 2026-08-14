import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, GraduationCap, Download, IndianRupee, Eye, CheckCircle2 } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import Link from "next/link"
import { getMaterialListings } from "@/lib/materials"
import Footer from "@/components/ui/footer"
import { getMaterialPath } from "@/lib/seo"
import { materialThumbnailSrc } from "@/lib/thumbnail-url"

export async function generateMetadata({ params }: { params: Promise<{ program: string }> }): Promise<Metadata> {
  const { program } = await params
  const programName = program.toUpperCase()
  return {
    title: `${programName} IGNOU Solved Assignments - Course Wise PDFs`,
    description: `Browse ${programName} IGNOU solved assignments grouped by semester and course code. Download assignment PDFs and solutions.`,
    keywords: [`${programName} IGNOU assignments`, `${programName} solved assignments`, "IGNOU assignment PDF"],
    alternates: { canonical: `/assignments/category/${program}` },
  }
}

export default async function AssignmentCategoryPage({ params }: { params: Promise<{ program: string }> }) {
  const { program } = await params
  const programName = program.toUpperCase()
  const dbAssignments = await getMaterialListings("assignment", "approved", programName)

  return (
    <div className="min-h-screen bg-gray-50">
      <SlidingNavbar />

      <div className="bg-white border-b">
        <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/assignments" className="text-blue-600 hover:text-blue-800 text-sm">
              Assignments
            </Link>
            <span className="text-gray-400">/</span>
            <span className="text-sm text-gray-600">{programName}</span>
          </div>
          <div className="flex items-center gap-3 mb-2 lg:mb-4">
            <GraduationCap className="h-6 w-6 lg:h-8 lg:w-8 text-blue-600" />
            <div>
              <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName} Assignments</h1>
              <p className="text-sm text-gray-500 mt-0.5">{dbAssignments.length} assignment{dbAssignments.length !== 1 ? 's' : ''} available</p>
            </div>
          </div>
          <p className="text-sm lg:text-lg text-gray-600">
            Assignments for {programName} program from our database
          </p>
        </div>
      </div>

      <div className="bg-white border-b">
        <div className="container mx-auto px-2 lg:px-4 py-2 lg:py-4">
          <div className="flex flex-col lg:flex-row gap-2 lg:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 lg:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder={`Search ${programName} assignments...`}
                  className="pl-8 lg:pl-10 h-8 lg:h-10 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select>
                <SelectTrigger className="w-24 lg:w-32 h-8 lg:h-10 text-xs lg:text-sm">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="h-8 lg:h-10 px-2 lg:px-4 bg-transparent">
                <Filter className="h-3 w-3 lg:h-4 lg:w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
        {dbAssignments.length === 0 ? (
          <div className="text-center py-12">
            <GraduationCap className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
            <p className="text-gray-600 mb-4">No assignments available for {programName} program yet.</p>
            <Link href="/materials">
              <Button>Upload an Assignment</Button>
            </Link>
          </div>
        ) : (() => {
          const SEMESTER_ORDER = [
            'Semester 1','Semester 2','Semester 3','Semester 4',
            'Semester 5','Semester 6','Semester 7','Semester 8',
            'Yearly 1','Yearly 2','Yearly 3','Yearly 4',
            'Half Yearly 1','Half Yearly 2','Other',
          ]
          const grouped = new Map<string, typeof dbAssignments>()
          for (const a of dbAssignments) {
            const key = a.semester || 'Other'
            if (!grouped.has(key)) grouped.set(key, [])
            grouped.get(key)!.push(a)
          }
          const entries = Array.from(grouped.entries()).sort(([a], [b]) => {
            const ai = SEMESTER_ORDER.indexOf(a)
            const bi = SEMESTER_ORDER.indexOf(b)
            if (ai !== -1 && bi !== -1) return ai - bi
            if (ai !== -1) return -1
            if (bi !== -1) return 1
            return a.localeCompare(b)
          })
          return (
            <div className="space-y-8">
              {entries.map(([sem, items]) => (
                <div key={sem}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-semibold text-gray-700 bg-gray-100 px-3 py-1 rounded-full">{sem}</span>
                    <span className="text-xs text-gray-400">{items.length} assignment{items.length !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map((assignment: any) => {
                      const thumbnailSrc = materialThumbnailSrc(assignment)
                      return (
                      <article key={assignment.id} className="rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md transition overflow-hidden">
                        {thumbnailSrc && (
                          <div className="relative h-36 overflow-hidden bg-gray-100">
                            <img
                              src={thumbnailSrc}
                              alt={assignment.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                            <div className="absolute bottom-2 left-2">
                              <span className="text-[10px] font-semibold bg-fuchsia-600 text-white px-2 py-0.5 rounded-full">
                                {assignment.material_type}
                              </span>
                            </div>
                          </div>
                        )}
                        <div className="p-4">
                          <div className="mb-2 flex flex-wrap gap-1.5 text-xs">
                            {!thumbnailSrc && (
                              <span className="rounded-md bg-fuchsia-50 px-2 py-1 text-fuchsia-700 font-medium">{assignment.material_type}</span>
                            )}
                            {assignment.programme && <span className="rounded-md bg-gray-100 px-2 py-1 text-gray-600">{assignment.programme}</span>}
                            {assignment.course_code && (
                              <span className="rounded-md bg-purple-50 px-2 py-1 text-purple-700">{assignment.course_code}</span>
                            )}
                          </div>
                          <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">{assignment.title}</h3>
                          {assignment.description && (
                            <p className="mt-1 text-xs text-gray-500 line-clamp-2">{assignment.description}</p>
                          )}
                          {assignment.seller_name && (
                            <p className="mt-1.5 text-xs text-gray-400">By {assignment.seller_name}</p>
                          )}
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-blue-600">
                              {assignment.price_paise === 0 ? 'Free' : `₹${assignment.price_paise / 100}`}
                            </span>
                            <div className="flex gap-1.5">
                              <Link
                                href={getMaterialPath(assignment)}
                                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50"
                              >
                                <Eye className="h-3 w-3" />
                                View
                              </Link>
                              <Link
                                href={`/ai-study-assistant?mode=paper-solve&program=${encodeURIComponent(assignment.programme || '')}&courseCode=${encodeURIComponent(assignment.course_code || '')}&question=${encodeURIComponent(`${assignment.title}\n\n${assignment.file_url || ''}`)}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 transition"
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Solve
                              </Link>
                              {assignment.price_paise > 0 ? (
                                <Link
                                  href={getMaterialPath(assignment)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                                >
                                  <IndianRupee className="h-3 w-3" />
                                  Buy
                                </Link>
                              ) : (
                                <a
                                  href={`/api/materials/${assignment.id}/download`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
                                >
                                  <Download className="h-3 w-3" />
                                  Download
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )
        })()}
      </div>
      <Footer />
    </div>
  )
}
