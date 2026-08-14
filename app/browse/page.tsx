import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Metadata } from 'next'
import { Badge } from "@/components/ui/badge"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { GraduationCap, BookOpen, FileText, PenTool, Calendar, Users, TrendingUp } from "lucide-react"
import Link from "next/link"
import Footer from "@/components/ui/footer"
import { previousPapersPath, previousPapersProgrammePath } from "@/lib/previous-paper-routes"

export const metadata: Metadata = {
  title: 'Browse IGNOU Study Materials – Assignments, Notes & Question Papers',
  description: 'Browse IGNOU study materials by program, semester, and category. Find assignments, study notes, and previous year question papers for BA, BCA, MCA, MA, and all other IGNOU programs.',
  keywords: ['browse IGNOU materials', 'IGNOU assignments by program', 'IGNOU notes by semester', 'IGNOU BA assignments', 'IGNOU BCA notes', 'IGNOU MCA papers'],
}

export default function BrowsePage() {
  const programs = [
    { name: "BA", fullName: "Bachelor of Arts", count: 45, color: "bg-blue-100 text-blue-800" },
    { name: "BCA", fullName: "Bachelor of Computer Applications", count: 32, color: "bg-green-100 text-green-800" },
    { name: "B.Com", fullName: "Bachelor of Commerce", count: 28, color: "bg-purple-100 text-purple-800" },
    { name: "MCA", fullName: "Master of Computer Applications", count: 24, color: "bg-orange-100 text-orange-800" },
    { name: "MA", fullName: "Master of Arts", count: 18, color: "bg-pink-100 text-pink-800" },
    { name: "M.Com", fullName: "Master of Commerce", count: 15, color: "bg-indigo-100 text-indigo-800" },
  ]

  const semesters = [
    { name: "1st", count: 42 },
    { name: "2nd", count: 38 },
    { name: "3rd", count: 35 },
    { name: "4th", count: 32 },
    { name: "5th", count: 28 },
    { name: "6th", count: 25 },
  ]

  const categories = [
    {
      name: "Assignments",
      icon: PenTool,
      count: 156,
      description: "Premium assignments with guaranteed high scores",
      href: "/assignments",
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      name: "Study Notes",
      icon: BookOpen,
      count: 89,
      description: "Comprehensive study materials simplified for easy understanding",
      href: "/notes",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      name: "Question Papers",
      icon: FileText,
      count: 73,
      description: "Past exam papers with solutions to boost your preparation",
      href: previousPapersPath,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ]

  const stats = [
    { label: "Total Materials", value: "318", icon: FileText },
    { label: "Programs Covered", value: "12", icon: GraduationCap },
    { label: "Happy Students", value: "25K+", icon: Users },
    { label: "Success Rate", value: "95%", icon: TrendingUp },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <SlidingNavbar />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-3 py-5 lg:px-4 lg:py-8">
          <div className="text-center">
            <h1 className="mb-2 text-xl font-black text-gray-900 lg:text-3xl">Browse Study Materials</h1>
            <p className="mx-auto max-w-2xl text-sm text-gray-600 lg:text-base">
              Explore our comprehensive collection of assignments, notes, and question papers organized by programs and
              semesters
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-3 py-3 lg:px-4 lg:py-5">
          <div className="grid grid-cols-4 gap-2 lg:gap-4">
            {stats.map((stat, index) => (
              <div key={index} className="rounded-lg border border-slate-100 bg-slate-50 px-2 py-2 text-center">
                <stat.icon className="mx-auto mb-1 h-4 w-4 text-blue-600 lg:h-6 lg:w-6" />
                <div className="text-sm font-black text-gray-900 lg:text-xl">{stat.value}</div>
                <div className="text-[9px] text-gray-600 lg:text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-3 py-5 lg:px-4 lg:py-8">
        {/* Categories */}
        <div className="mb-8 lg:mb-12">
          <h2 className="mb-3 text-lg font-black text-gray-900 lg:text-xl">Browse by Category</h2>
          <div className="grid grid-cols-3 gap-2 lg:gap-4">
            {categories.map((category) => (
              <Link key={category.name} href={category.href} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300">
                <Card className={`${category.bgColor} h-full cursor-pointer border-0 transition hover:-translate-y-0.5 hover:shadow-md`}>
                  <CardHeader className="p-2 pb-1 lg:p-4 lg:pb-2">
                    <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-3">
                      <category.icon className={`h-5 w-5 ${category.color}`} />
                      <CardTitle className="text-[11px] leading-tight lg:text-base">{category.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="p-2 pt-0 lg:p-4 lg:pt-0">
                    <p className="mb-2 hidden text-sm text-gray-600 lg:block">{category.description}</p>
                    <Badge variant="secondary" className="text-xs">
                      {category.count} items
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Programs */}
        <div className="mb-8 lg:mb-12">
          <h2 className="mb-3 text-lg font-black text-gray-900 lg:text-xl">Browse by Program</h2>
          <div className="grid grid-cols-3 gap-2 lg:gap-4">
            {programs.map((program) => (
              <Card key={program.name} className="transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus-within:ring-2 focus-within:ring-blue-200">
                <CardContent className="p-2 lg:p-4">
                  <div className="mb-1 flex items-center justify-between gap-1 lg:mb-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0 text-gray-600 lg:h-5 lg:w-5" />
                      <span className="truncate text-xs font-semibold lg:text-base">{program.name}</span>
                    </div>
                    <Badge className={`${program.color} text-xs`}>{program.count}</Badge>
                  </div>
                  <p className="line-clamp-2 text-[10px] text-gray-600 lg:text-sm">{program.fullName}</p>
                  <div className="mt-2 flex flex-wrap gap-1 lg:mt-3 lg:gap-2">
                    <Link
                      href={`/assignments/category/${program.name.toLowerCase()}`}
                      className="text-xs text-blue-600 hover:text-blue-800"
                    >
                      Assignments
                    </Link>
                    <span className="text-xs text-gray-400">•</span>
                    <Link
                      href={`/notes/category/${program.name.toLowerCase()}`}
                      className="text-xs text-green-600 hover:text-green-800"
                    >
                      Notes
                    </Link>
                    <span className="text-xs text-gray-400">•</span>
                    <Link
                      href={previousPapersProgrammePath(program.name.toLowerCase().replace(/[^a-z0-9]+/g, ''))}
                      className="text-xs text-purple-600 hover:text-purple-800"
                    >
                      Papers
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Semesters */}
        <div>
          <h2 className="mb-3 text-lg font-black text-gray-900 lg:text-xl">Browse by Semester</h2>
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
            {semesters.map((semester) => (
              <Link key={semester.name} href={`/assignments/semester/${semester.name}`} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300">
                <Card className="cursor-pointer transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
                  <CardContent className="p-2 text-center lg:p-4">
                    <Calendar className="mx-auto mb-1 h-5 w-5 text-blue-600 lg:h-8 lg:w-8" />
                    <div className="text-xs font-semibold lg:text-base">{semester.name} Semester</div>
                    <Badge variant="outline" className="text-xs mt-1">
                      {semester.count} items
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
