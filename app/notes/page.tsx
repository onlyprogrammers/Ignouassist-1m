import { Card, CardContent } from "@/components/ui/card"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { Brain, Search, TrendingUp, Users, Star } from "lucide-react"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function NotesPage() {
  const popularPrograms = [
    {
      code: "BCA",
      name: "Bachelor of Computer Applications",
      slug: "bca-notes",
      students: "25K+",
      rating: 4.8,
      notes: 180,
      color: "bg-green-500",
      textColor: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      code: "MCA",
      name: "Master of Computer Applications",
      slug: "mca-notes",
      students: "15K+",
      rating: 4.7,
      notes: 120,
      color: "bg-purple-500",
      textColor: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      code: "BA",
      name: "Bachelor of Arts",
      slug: "ba-notes",
      students: "30K+",
      rating: 4.6,
      notes: 220,
      color: "bg-blue-500",
      textColor: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      code: "BCOM",
      name: "Bachelor of Commerce",
      slug: "bcom-notes",
      students: "20K+",
      rating: 4.5,
      notes: 160,
      color: "bg-orange-500",
      textColor: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      code: "BBA",
      name: "Bachelor of Business Administration",
      slug: "bba-notes",
      students: "18K+",
      rating: 4.4,
      notes: 140,
      color: "bg-pink-500",
      textColor: "text-pink-600",
      bgColor: "bg-pink-50",
    },
  ]

  const otherPrograms = [
    { code: "BSC", name: "Bachelor of Science", slug: "bsc-notes" },
    { code: "MSC", name: "Master of Science", slug: "msc-notes" },
    { code: "BED", name: "Bachelor of Education", slug: "bed-notes" },
    { code: "MED", name: "Master of Education", slug: "med-notes" },
    { code: "MBA", name: "Master of Business Administration", slug: "mba-notes" },
    { code: "MCOM", name: "Master of Commerce", slug: "mcom-notes" },
    { code: "BTS", name: "Bachelor of Tourism Studies", slug: "bts-notes" },
    { code: "MTS", name: "Master of Tourism Studies", slug: "mts-notes" },
    { code: "BLIS", name: "Bachelor of Library and Information Science", slug: "blis-notes" },
    { code: "MLIS", name: "Master of Library and Information Science", slug: "mlis-notes" },
    { code: "PGDCA", name: "Post Graduate Diploma in Computer Applications", slug: "pgdca-notes" },
    { code: "PGDIBO", name: "Post Graduate Diploma in International Business Operations", slug: "pgdibo-notes" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <SlidingNavbar />

      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">
        <div className="container mx-auto px-4 py-8 lg:py-12">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 mb-4">
              <Brain className="h-5 w-5" />
              <span className="text-sm font-medium">IGNOU Study Notes</span>
            </div>
            <h1 className="text-3xl lg:text-5xl font-bold mb-4">Find Your Program Study Notes</h1>
            <p className="text-green-100 text-lg lg:text-xl max-w-2xl mx-auto">
              Access comprehensive study notes for all IGNOU programs with detailed explanations and easy-to-understand
              content
            </p>
          </div>

          <div className="flex justify-center mt-8">
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                <span>80K+ Downloads</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>35K+ Students</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-current" />
                <span>4.8 Rating</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search for programs, subjects, or study materials..."
              className="pl-12 h-12 text-base border-gray-300 focus:border-green-500"
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 lg:py-12">
        {/* Popular Programs */}
        <div className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">Popular Programs</h2>
            <p className="text-gray-600 text-lg">Most downloaded study notes by our students</p>
          </div>

          <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-5 gap-3 md:gap-6">
            {popularPrograms.map((program) => (
              <Link key={program.code} href={`/notes/${program.slug}`}>
                <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-0 shadow-lg hover:scale-105">
                  <CardContent className="p-3 md:p-6 text-center">
                    <div
                      className={`w-12 h-12 md:w-16 md:h-16 ${program.color} rounded-full flex items-center justify-center mx-auto mb-2 md:mb-4 group-hover:scale-110 transition-transform`}
                    >
                      <span className="text-white font-bold text-sm md:text-lg">{program.code}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-xs md:text-sm mb-1 md:mb-2 line-clamp-2 group-hover:text-green-600 transition-colors">
                      {program.name}
                    </h3>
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
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Other Programs */}
        <div>
          <div className="text-center mb-8">
            <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">All Programs</h2>
            <p className="text-gray-600 text-lg">Browse study notes for all IGNOU programs</p>
          </div>

          <div className="grid grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
            {otherPrograms.map((program) => (
              <Link key={program.code} href={`/notes/${program.slug}`}>
                <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105">
                  <CardContent className="p-3 md:p-4 text-center">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2 group-hover:bg-green-100 transition-colors">
                      <span className="text-gray-600 font-semibold text-xs md:text-sm group-hover:text-green-600">
                        {program.code}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900 text-xs line-clamp-2 group-hover:text-green-600 transition-colors">
                      {program.name}
                    </h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-16 bg-white rounded-2xl shadow-lg p-6 lg:p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Why Choose Our Study Notes?</h3>
            <p className="text-gray-600">Trusted by thousands of IGNOU students</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-green-600 mb-2">500+</div>
              <div className="text-gray-600">Programs Covered</div>
            </div>
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-blue-600 mb-2">15K+</div>
              <div className="text-gray-600">Study Notes</div>
            </div>
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-purple-600 mb-2">4.8</div>
              <div className="text-gray-600">Average Rating</div>
            </div>
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-orange-600 mb-2">Easy</div>
              <div className="text-gray-600">To Understand</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
