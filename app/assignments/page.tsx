import { Card, CardContent } from "@/components/ui/card"
<<<<<<< HEAD
import { Button } from "@/components/ui/button"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { Download, GraduationCap, IndianRupee, Search, Star, TrendingUp, Upload, Users } from "lucide-react"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { getMaterialListings } from "@/lib/materials"
import { ProgrammeBanner } from "@/components/programme-banner"
import { ProgrammeContent } from "@/components/programme-content"

export default async function AssignmentsPage() {
  const dbAssignments = await getMaterialListings("assignment")

  const popularPrograms = [
    {
      code: "BCA",
      name: "Bachelor of Computer Applications",
      slug: "bca",
      students: "25K+",
      rating: 4.8,
      assignments: 120,
      color: "bg-blue-500",
      textColor: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      code: "MCA",
      name: "Master of Computer Applications",
      slug: "mca",
      students: "15K+",
      rating: 4.7,
      assignments: 80,
      color: "bg-purple-500",
      textColor: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      code: "BA",
      name: "Bachelor of Arts",
      slug: "ba",
      students: "30K+",
      rating: 4.6,
      assignments: 150,
      color: "bg-green-500",
      textColor: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      code: "BCOM",
      name: "Bachelor of Commerce",
      slug: "bcom",
      students: "20K+",
      rating: 4.5,
      assignments: 100,
      color: "bg-orange-500",
      textColor: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      code: "BBA",
      name: "Bachelor of Business Administration",
      slug: "bba",
      students: "18K+",
      rating: 4.4,
      assignments: 90,
      color: "bg-pink-500",
      textColor: "text-pink-600",
      bgColor: "bg-pink-50",
    },
  ]

  const otherPrograms = [
    { code: "BSC", name: "Bachelor of Science", slug: "bsc" },
    { code: "MSC", name: "Master of Science", slug: "msc" },
    { code: "BED", name: "Bachelor of Education", slug: "bed" },
    { code: "MED", name: "Master of Education", slug: "med" },
    { code: "MBA", name: "Master of Business Administration", slug: "mba" },
    { code: "MCOM", name: "Master of Commerce", slug: "mcom" },
    { code: "BTS", name: "Bachelor of Tourism Studies", slug: "bts" },
    { code: "MTS", name: "Master of Tourism Studies", slug: "mts" },
    { code: "BLIS", name: "Bachelor of Library and Information Science", slug: "blis" },
    { code: "MLIS", name: "Master of Library and Information Science", slug: "mlis" },
    { code: "PGDCA", name: "Post Graduate Diploma in Computer Applications", slug: "pgdca" },
    { code: "PGDIBO", name: "Post Graduate Diploma in International Business Operations", slug: "pgdibo" },
  ]
=======
import { SlidingNavbar } from "@/components/sliding-navbar"
import { GraduationCap, Search, Star, TrendingUp, Users } from "lucide-react"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { getDistinctProgrammes } from "@/lib/materials"
import { getAllProgrammes, getProgrammeFullName } from "@/lib/programmes"

const CARD_COLORS = [
  { color: "bg-blue-500" },
  { color: "bg-purple-500" },
  { color: "bg-green-500" },
  { color: "bg-orange-500" },
  { color: "bg-pink-500" },
]

const FALLBACK_POPULAR = [
  { code: "BCA", name: "Bachelor of Computer Applications", slug: "bca", count: 0 },
  { code: "MCA", name: "Master of Computer Applications", slug: "mca", count: 0 },
  { code: "BA", name: "Bachelor of Arts", slug: "ba", count: 0 },
  { code: "BCOM", name: "Bachelor of Commerce", slug: "bcom", count: 0 },
  { code: "BBA", name: "Bachelor of Business Administration", slug: "bba", count: 0 },
]

const FALLBACK_OTHER = [
  { code: "BSC", name: "Bachelor of Science", slug: "bsc" },
  { code: "MSC", name: "Master of Science", slug: "msc" },
  { code: "BED", name: "Bachelor of Education", slug: "bed" },
  { code: "MED", name: "Master of Education", slug: "med" },
  { code: "MBA", name: "Master of Business Administration", slug: "mba" },
  { code: "MCOM", name: "Master of Commerce", slug: "mcom" },
  { code: "BTS", name: "Bachelor of Tourism Studies", slug: "bts" },
  { code: "MTS", name: "Master of Tourism Studies", slug: "mts" },
  { code: "BLIS", name: "Bachelor of Library and Information Science", slug: "blis" },
  { code: "MLIS", name: "Master of Library and Information Science", slug: "mlis" },
  { code: "PGDCA", name: "Post Graduate Diploma in Computer Applications", slug: "pgdca" },
  { code: "PGDIBO", name: "Post Graduate Diploma in International Business Operations", slug: "pgdibo" },
]

export default async function AssignmentsPage() {
  let popularPrograms = FALLBACK_POPULAR
  let otherPrograms: { code: string; name: string; slug: string; count?: number }[] = FALLBACK_OTHER

  try {
    const [dbRows, allProgrammes] = await Promise.all([
      getDistinctProgrammes('assignment'),
      Promise.resolve(getAllProgrammes()),
    ])

    if (dbRows.length >= 1) {
      popularPrograms = dbRows.slice(0, 5).map(row => ({
        code: row.programme,
        name: getProgrammeFullName(allProgrammes, row.programme),
        slug: row.programme.toLowerCase(),
        count: parseInt(row.count, 10),
      }))

      const popularCodes = new Set(popularPrograms.map(p => p.code))
      const restFromDb = dbRows.slice(5).map(row => ({
        code: row.programme,
        name: getProgrammeFullName(allProgrammes, row.programme),
        slug: row.programme.toLowerCase(),
        count: parseInt(row.count, 10),
      }))
      const fallbackFiltered = FALLBACK_OTHER.filter(p => !popularCodes.has(p.code))
      otherPrograms = [
        ...restFromDb,
        ...fallbackFiltered.filter(f => !restFromDb.some(r => r.code === f.code)),
      ]
    }
  } catch {
  }
>>>>>>> 495cbcf ('pdate')

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <SlidingNavbar />

<<<<<<< HEAD
      {/* Header */}
=======
>>>>>>> 495cbcf ('pdate')
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="container mx-auto px-4 py-4 lg:py-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 mb-4">
              <GraduationCap className="h-5 w-5" />
              <span className="text-sm font-medium">IGNOU Assignments</span>
            </div>
            <h1 className="text-lg lg:text-2xl font-bold mb-2">Find Your Program Assignments</h1>
            <p className="text-blue-100 text-sm lg:text-xl max-w-2xl mx-auto">
              Download high-quality assignments for all IGNOU programs with detailed solutions and explanations
            </p>
          </div>

          <div className="flex justify-center mt-4">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                <span>50K+ Downloads</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>25K+ Students</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-current" />
                <span>4.8 Rating</span>
              </div>
            </div>
          </div>
        </div>
      </div>

<<<<<<< HEAD
      {/* Search Bar */}
=======
>>>>>>> 495cbcf ('pdate')
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-2">
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search for programs, subjects, or assignment codes..."
              className="pl-12 h-12 text-base border-gray-300 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 lg:py-12">
<<<<<<< HEAD
        <ProgrammeBanner />
        <ProgrammeContent materialType="assignment" />

        {dbAssignments.length > 0 && (
          <div className="mb-8">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Assignments from database</h2>
                <p className="text-gray-600">Approved uploads load from RDS first for faster browsing.</p>
              </div>
              <Link href="/materials">
                <Button>
                  <Upload className="h-4 w-4" />
                  Upload assignment
                </Button>
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {dbAssignments.slice(0, 6).map((assignment) => (
                <Card key={assignment.id} className="border-0 shadow-lg">
                  <CardContent className="p-5">
                    <div className="mb-3 flex flex-wrap gap-2 text-xs text-gray-500">
                      {assignment.programme && <span>{assignment.programme}</span>}
                      {assignment.course_code && <span>{assignment.course_code}</span>}
                    </div>
                    <h3 className="font-bold text-gray-900">{assignment.title}</h3>
                    {assignment.description && (
                      <p className="mt-2 line-clamp-2 text-sm text-gray-600">{assignment.description}</p>
                    )}
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-gray-700">
                        {assignment.price_paise > 0 ? `Rs ${assignment.price_paise / 100}` : "Free"}
                      </span>
                      <a href={assignment.file_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm">
                          {assignment.price_paise > 0 ? <IndianRupee className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                          Open
                        </Button>
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Popular Programs */}
=======

>>>>>>> 495cbcf ('pdate')
        <div className="mb-8">
          <div className="text-center mb-4">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">Popular Programs</h2>
            <p className="text-gray-600 text-lg">Most downloaded assignments by our students</p>
          </div>

          <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-5 gap-3 md:gap-6">
<<<<<<< HEAD
            {popularPrograms.map((program) => (
=======
            {popularPrograms.map((program, idx) => (
>>>>>>> 495cbcf ('pdate')
              <Link key={program.code} href={`/assignments/${program.slug}`}>
                <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-0 shadow-lg hover:scale-105">
                  <CardContent className="p-3 md:p-6 text-center">
                    <div
<<<<<<< HEAD
                      className={`w-12 h-12 md:w-16 md:h-16 ${program.color} rounded-full flex items-center justify-center mx-auto mb-2 md:mb-4 group-hover:scale-110 transition-transform`}
=======
                      className={`w-12 h-12 md:w-16 md:h-16 ${CARD_COLORS[idx % CARD_COLORS.length].color} rounded-full flex items-center justify-center mx-auto mb-2 md:mb-4 group-hover:scale-110 transition-transform`}
>>>>>>> 495cbcf ('pdate')
                    >
                      <span className="text-white font-bold text-sm md:text-lg">{program.code}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-xs md:text-sm mb-1 md:mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {program.name}
                    </h3>
<<<<<<< HEAD
                    <div className="space-y-1 text-xs text-gray-500">
                      <div className="flex items-center justify-center gap-1">
                        <Users className="h-3 w-3" />
                        <span>{program.students}</span>
                      </div>
                      <div className="flex items-center justify-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{program.rating}</span>
                      </div>
                    </div>
=======
                    {(program.count ?? 0) > 0 && (
                      <div className="text-xs text-gray-500 flex items-center justify-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>{program.count} assignments</span>
                      </div>
                    )}
>>>>>>> 495cbcf ('pdate')
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

<<<<<<< HEAD
        {/* Other Programs */}
=======
>>>>>>> 495cbcf ('pdate')
        <div>
          <div className="text-center mb-8">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">All Programs</h2>
            <p className="text-gray-600 text-lg">Browse assignments for all IGNOU programs</p>
          </div>

          <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
            {otherPrograms.map((program) => (
              <Link key={program.code} href={`/assignments/${program.slug}`}>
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
<<<<<<< HEAD
=======
                    {(program.count ?? 0) > 0 && (
                      <p className="text-xs text-green-600 mt-1">{program.count} in DB</p>
                    )}
>>>>>>> 495cbcf ('pdate')
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

<<<<<<< HEAD
        {/* Stats Section */}
=======
>>>>>>> 495cbcf ('pdate')
        <div className="mt-16 bg-white rounded-2xl shadow-lg p-6 lg:p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Why Choose Our Assignments?</h3>
            <p className="text-gray-600">Trusted by thousands of IGNOU students</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-blue-600 mb-2">500+</div>
              <div className="text-gray-600">Programs Covered</div>
            </div>
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-green-600 mb-2">10K+</div>
              <div className="text-gray-600">Assignments</div>
            </div>
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-purple-600 mb-2">4.8</div>
              <div className="text-gray-600">Average Rating</div>
            </div>
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-orange-600 mb-2">95%</div>
              <div className="text-gray-600">Success Rate</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
