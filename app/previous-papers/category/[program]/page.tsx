import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, GraduationCap } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import ProductCard from "@/components/product-card"
import Link from "next/link"

export default function question-paperCategoryPage({ params }: { params: { program: string } }) {
  const programName = params.program.toUpperCase()

  const question-papers = [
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
      description: "Comprehensive question-paper covering poetry, prose, and drama analysis with detailed explanations",
      image: "/placeholder.svg?height=200&width=300",
      category: "question-paper" as const,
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
      category: "question-paper" as const,
    },
  ].filter((question-paper) => question-paper.program === programName)

  return (
    <div className="min-h-screen bg-gray-50">
      <SlidingNavbar />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/question-papers" className="text-blue-600 hover:text-blue-800 text-sm">
              question-papers
            </Link>
            <span className="text-gray-400">/</span>
            <span className="text-sm text-gray-600">{programName}</span>
          </div>
          <div className="flex items-center gap-3 mb-2 lg:mb-4">
            <GraduationCap className="h-6 w-6 lg:h-8 lg:w-8 text-blue-600" />
            <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName} question-papers</h1>
          </div>
          <p className="text-sm lg:text-lg text-gray-600">
            Premium question-papers for {programName} program with guaranteed high scores
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-2 lg:px-4 py-2 lg:py-4">
          <div className="flex flex-col lg:flex-row gap-2 lg:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 lg:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder={`Search ${programName} question-papers...`}
                  className="pl-8 lg:pl-10 h-8 lg:h-10 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select>
                <SelectTrigger className="w-24 lg:w-32 h-8 lg:h-10 text-xs lg:text-sm">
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
              <Button variant="outline" size="sm" className="h-8 lg:h-10 px-2 lg:px-4 bg-transparent">
                <Filter className="h-3 w-3 lg:h-4 lg:w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
        {question-papers.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
            {question-papers.map((question-paper) => (
              <ProductCard key={question-paper.id} {...question-paper} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <GraduationCap className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No question-papers found</h3>
            <p className="text-gray-600">No question-papers available for {programName} program yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
