import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, FileText, Calendar } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import ProductCard from "@/components/product-card"
import Link from "next/link"

export default function PapersCategoryPage({ params }: { params: { program: string } }) {
  const programName = params.program.toUpperCase()

  const papers = [
    {
      id: "1",
      code: "BEGC-101",
      title: "An Introduction to Literature - June 2023",
      program: "BA",
      semester: "1st",
      price: 0,
      type: "free" as const,
      rating: 4.6,
      reviews: 2800,
      downloads: 8900,
      description: "Previous year question paper with detailed solutions and marking scheme",
      image: "/placeholder.svg?height=200&width=300",
      category: "paper" as const,
    },
  ].filter((paper) => paper.program === programName)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <SlidingNavbar />

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-purple-200">
        <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/previous-papers" className="text-purple-600 hover:text-purple-800 text-sm">
              Question Papers
            </Link>
            <span className="text-gray-400">/</span>
            <span className="text-sm text-gray-600">{programName}</span>
          </div>
          <div className="flex items-center gap-2 lg:gap-3 mb-2 lg:mb-4">
            <div className="relative">
              <FileText className="h-6 w-6 lg:h-8 lg:w-8 text-purple-600" />
              <Calendar className="absolute -bottom-1 -right-1 h-3 w-3 lg:h-4 lg:w-4 text-pink-500" />
            </div>
            <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName} Question Papers</h1>
          </div>
          <p className="text-sm lg:text-lg text-gray-600">
            Past exam papers for {programName} program with solutions to boost your preparation
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-purple-100">
        <div className="container mx-auto px-2 lg:px-4 py-2 lg:py-4">
          <div className="flex flex-col lg:flex-row gap-2 lg:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 lg:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder={`Search ${programName} papers...`}
                  className="pl-8 lg:pl-10 h-8 lg:h-10 text-sm border-purple-200 focus:border-purple-400"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select>
                <SelectTrigger className="w-20 lg:w-28 h-8 lg:h-10 text-xs lg:text-sm border-purple-200">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2023">2023</SelectItem>
                  <SelectItem value="2022">2022</SelectItem>
                  <SelectItem value="2021">2021</SelectItem>
                  <SelectItem value="2020">2020</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-24 lg:w-32 h-8 lg:h-10 text-xs lg:text-sm border-purple-200">
                  <SelectValue placeholder="Semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="1st">1st Sem</SelectItem>
                  <SelectItem value="2nd">2nd Sem</SelectItem>
                  <SelectItem value="3rd">3rd Sem</SelectItem>
                  <SelectItem value="4th">4th Sem</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                className="h-8 lg:h-10 px-2 lg:px-4 border-purple-200 hover:bg-purple-50 bg-transparent"
              >
                <Filter className="h-3 w-3 lg:h-4 lg:w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
        {papers.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
            {papers.map((paper) => (
              <ProductCard key={paper.id} {...paper} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FileText className="h-16 w-16 text-purple-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No papers found</h3>
            <p className="text-gray-600">No question papers available for {programName} program yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
