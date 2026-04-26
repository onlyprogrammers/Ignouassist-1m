'use client'
import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertCircle, Download, Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface PaperLink {
  date: string
  year: string
  url: string
  month: string
}

interface CourseData {
  courseCode: string
  courseName: string
  courseLink: string
  papersByYear: {
    [year: string]: PaperLink[]
  }
}

export default function PreviousPapersPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const slug = params?.slug as string
  const courseLink = searchParams?.get('courseLink')

  const [courseData, setCourseData] = useState<CourseData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPapers = async () => {
      if (!slug) return

      try {
        setLoading(true)
        setError(null)

        // Extract course code from slug (e.g., "bca-bcs-012-previous-question-paper" -> "BCS-012")
        const courseCodeMatch = slug.match(/([a-z]+-\d+)/i)
        const courseCode = courseCodeMatch ? courseCodeMatch[1].toUpperCase() : slug.toUpperCase()

        let url: string
        
        // If we have a courseLink, use it directly
        if (courseLink) {
          url = `/api/scrape-papers-from-url?url=${encodeURIComponent(courseLink)}&code=${courseCode}&name=${courseCode}`
        } else {
          // Fallback to course code scraper
          url = `/api/scrape-course-papers?course=${courseCode}`
        }

        const response = await fetch(url)

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || 'Failed to fetch course papers')
        }

        const data = await response.json()
        setCourseData(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
        console.error('Error fetching papers:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchPapers()
  }, [slug, courseLink])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-white text-lg">Loading previous papers...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4">
        <div className="max-w-4xl mx-auto mt-8">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button
            onClick={() => window.location.reload()}
            className="mt-4"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  if (!courseData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <p className="text-white text-lg">No papers found</p>
      </div>
    )
  }

  const years = Object.keys(courseData.papersByYear).sort((a, b) => parseInt(b) - parseInt(a))

  // Check if there are any papers at all
  const hasPapers = years.length > 0 && years.some(year => courseData.papersByYear[year].length > 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-2">{courseData.courseName}</h1>
          <p className="text-blue-100 text-lg">Course Code: {courseData.courseCode}</p>
          {courseData.courseLink && (
            <a
              href={courseData.courseLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              📚 View on Source Website
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {!hasPapers ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📄</div>
                <h3 className="text-xl font-semibold text-slate-300 mb-2">
                  No Previous Papers Available
                </h3>
                <p className="text-slate-400 max-w-md mx-auto">
                  Previous year question papers for {courseData.courseCode} are not available on the source website yet.
                  Please check back later or try another course.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue={years[0]} className="w-full">
            <div className="mb-6 overflow-x-auto">
              <TabsList className="bg-slate-700/50 w-full justify-start">
                {years.map((year) => (
                  <TabsTrigger
                    key={year}
                    value={year}
                    className="text-slate-300 data-[state=active]:text-white data-[state=active]:bg-blue-600"
                  >
                    {year} ({courseData.papersByYear[year].length})
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {years.map((year) => (
              <TabsContent key={year} value={year} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {courseData.papersByYear[year].map((paper, idx) => (
                    <Card
                      key={idx}
                      className="bg-slate-800 border-slate-700 hover:border-blue-500 transition-colors"
                    >
                      <CardHeader>
                        <CardTitle className="text-lg text-white">
                          {paper.date}
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                          Examination Paper
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <a
                          href={paper.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 w-full"
                        >
                          <Button
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Paper
                          </Button>
                        </a>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {courseData.papersByYear[year].length === 0 && (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardContent className="pt-6">
                      <p className="text-slate-400 text-center py-8">
                        No papers available for {year}
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>

      {/* Footer Info */}
      <div className="border-t border-slate-700 mt-12 py-6 px-4">
        <div className="max-w-6xl mx-auto">
          <p className="text-slate-400 text-sm">
            📝 These are previous examination papers for {courseData.courseCode}.
            Download them to practice and prepare for your exams.
          </p>
        </div>
      </div>
    </div>
  )
}