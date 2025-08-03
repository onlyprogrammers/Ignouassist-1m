import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, BookOpen } from "lucide-react"
import { SlidingNavbar } from "@/components/sliding-navbar"
import ProductCard from "@/components/product-card"
import Link from "next/link"

export default function NotesCategoryPage({ params }: { params: { program: string } }) {
  const programName = params.program.toUpperCase()

  const notes = [
    {
      id: "1",
      code: "BEGC-101",
      title: "An Introduction to Literature",
      program: "BA",
      semester: "1st",
      price: 0,
      type: "free" as const,
      rating: 4.7,
      reviews: 5200,
      downloads: 15600,
      description: "Complete study notes covering all units with examples, analysis, and key points highlighted",
      image: "/placeholder.svg?height=200&width=300",
      category: "note" as const,
    },
  ].filter((note) => note.program === programName)

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <SlidingNavbar />

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-green-200">
        <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
          <div className="flex items-center gap-2 mb-2">
            <Link href="/notes" className="text-green-600 hover:text-green-800 text-sm">
              Study Notes
            </Link>
            <span className="text-gray-400">/</span>
            <span className="text-sm text-gray-600">{programName}</span>
          </div>
          <div className="flex items-center gap-2 lg:gap-3 mb-2 lg:mb-4">
            <BookOpen className="h-6 w-6 lg:h-8 lg:w-8 text-green-600" />
            <h1 className="text-xl lg:text-3xl font-bold text-gray-900">{programName} Study Notes</h1>
          </div>
          <p className="text-sm lg:text-lg text-gray-600">
            Comprehensive study materials for {programName} program simplified for easy understanding
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-green-100">
        <div className="container mx-auto px-2 lg:px-4 py-2 lg:py-4">
          <div className="flex flex-col lg:flex-row gap-2 lg:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 lg:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder={`Search ${programName} notes...`}
                  className="pl-8 lg:pl-10 h-8 lg:h-10 text-sm border-green-200 focus:border-green-400"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select>
                <SelectTrigger className="w-24 lg:w-32 h-8 lg:h-10 text-xs lg:text-sm border-green-200">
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
                className="h-8 lg:h-10 px-2 lg:px-4 border-green-200 hover:bg-green-50 bg-transparent"
              >
                <Filter className="h-3 w-3 lg:h-4 lg:w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container mx-auto px-2 lg:px-4 py-3 lg:py-6">
        {notes.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-6">
            {notes.map((note) => (
              <ProductCard key={note.id} {...note} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-green-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notes found</h3>
            <p className="text-gray-600">No study notes available for {programName} program yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
