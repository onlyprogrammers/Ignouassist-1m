import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
<<<<<<< HEAD
import { Search, Filter, GraduationCap } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import ProductCard from "@/components/product-card"
import Link from "next/link"

export default function AssignmentCategoryPage({ params }: { params: { program: string } }) {
  const programName = params.program.toUpperCase()

  const assignments = [
    {
      id: "1",
      code: "BEGC-101",
      title: "An Introduction to Literature",
      program: "BA",
      semester: "1st",
      price: 0,
      originalPrice: 199,
      type: "free" as const,
      rating: 4.8,
      reviews: 1250,
      downloads: 5200,
      description: "Comprehensive assignment covering poetry, prose, and drama analysis with detailed explanations",
      image: "/placeholder.svg?height=200&width=300",
      category: "assignment" as const,
    },
    {
      id: "2",
      code: "BPSC-101",
      title: "Introduction to Political Theory",
      program: "BA",
      semester: "1st",
      price: 99,
      originalPrice: 199,
      type: "premium" as const,
      rating: 4.6,
      reviews: 743,
      downloads: 1900,
      description: "Political theory concepts with contemporary examples and detailed analysis",
      image: "/placeholder.svg?height=200&width=300",
      category: "assignment" as const,
    },
  ].filter((assignment) => assignment.program === programName)
=======
import { Search, Filter, GraduationCap, Download, IndianRupee } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import Link from "next/link"
import { getMaterialListings } from "@/lib/materials"

export default async function AssignmentCategoryPage({ params }: { params: { program: string } }) {
  const programName = params.program.toUpperCase()
  const dbAssignments = await getMaterialListings("assignment", "approved", programName)
>>>>>>> 495cbcf ('pdate')

  return (
    <div className="min-h-screen bg-gray-50">
      <SlidingNavbar />

<<<<<<< HEAD
      {/* Header */}
=======
>>>>>>> 495cbcf ('pdate')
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
<<<<<<< HEAD
            <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName} Assignments</h1>
          </div>
          <p className="text-sm lg:text-lg text-gray-600">
            Premium assignments for {programName} program with guaranteed high scores
=======
            <div>
              <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName} Assignments</h1>
              <p className="text-sm text-gray-500 mt-0.5">{dbAssignments.length} assignment{dbAssignments.length !== 1 ? 's' : ''} available</p>
            </div>
          </div>
          <p className="text-sm lg:text-lg text-gray-600">
            Assignments for {programName} program from our database
>>>>>>> 495cbcf ('pdate')
          </p>
        </div>
      </div>

<<<<<<< HEAD
      {/* Filters */}
=======
>>>>>>> 495cbcf ('pdate')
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
<<<<<<< HEAD
                  <SelectValue placeholder="Semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="1st">1st Sem</SelectItem>
                  <SelectItem value="2nd">2nd Sem</SelectItem>
                  <SelectItem value="3rd">3rd Sem</SelectItem>
                  <SelectItem value="4th">4th Sem</SelectItem>
=======
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
>>>>>>> 495cbcf ('pdate')
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="h-8 lg:h-10 px-2 lg:px-4 bg-transparent">
                <Filter className="h-3 w-3 lg:h-4 lg:w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

<<<<<<< HEAD
      {/* Products Grid */}
      <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
        {assignments.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
            {assignments.map((assignment) => (
              <ProductCard key={assignment.id} {...assignment} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <GraduationCap className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments found</h3>
            <p className="text-gray-600">No assignments available for {programName} program yet.</p>
          </div>
        )}
=======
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
                    {items.map((assignment) => (
                      <article key={assignment.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition">
                        <div className="flex flex-col gap-3">
                          <div>
                            <div className="mb-2 flex flex-wrap gap-2 text-xs text-gray-500">
                              <span className="rounded-md bg-blue-50 px-2 py-1 text-blue-700 font-medium">{assignment.material_type}</span>
                              {assignment.programme && <span className="rounded-md bg-gray-100 px-2 py-1">{assignment.programme}</span>}
                              {assignment.course_code && (
                                <span className="rounded-md bg-purple-50 px-2 py-1 text-purple-700">{assignment.course_code}</span>
                              )}
                            </div>
                            <h3 className="font-semibold text-gray-900 text-sm">{assignment.title}</h3>
                            {assignment.description && (
                              <p className="mt-1 text-xs text-gray-600 line-clamp-2">{assignment.description}</p>
                            )}
                            {assignment.seller_name && (
                              <p className="mt-2 text-xs text-gray-500">By {assignment.seller_name}</p>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-blue-600">
                              {assignment.price_paise === 0 ? 'Free' : `₹${assignment.price_paise / 100}`}
                            </span>
                            <a
                              href={assignment.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition"
                            >
                              {assignment.price_paise > 0 ? (
                                <><IndianRupee className="h-3 w-3" /> Buy</>
                              ) : (
                                <><Download className="h-3 w-3" /> Download</>
                              )}
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        })()}
>>>>>>> 495cbcf ('pdate')
      </div>
    </div>
  )
}
