import type { Metadata } from "next"
import Link from "next/link"
import { SlidingNavbar } from "@/components/sliding-navbar"
import { ArrowRight, BookMarked, CheckCircle2, Download, GraduationCap, Search, Sparkles } from "lucide-react"
import { getDistinctProgrammes } from "@/lib/materials"
import { getAllProgrammes, getProgrammeFullName } from "@/lib/programmes"
import { ProgramDirectorySearch } from "@/components/program-directory-search"
import { Button } from "@/components/ui/button"

type ProgrammeCountRow = { programme: string; count: string }

export const metadata: Metadata = {
  title: "IGNOU Notes - Programme Wise Study Notes PDF",
  description:
    "Browse IGNOU notes by programme, semester and course code. Download study notes, summaries and exam preparation material for BCA, MCA, BA, BCOM and more.",
  keywords: [
    "IGNOU notes",
    "IGNOU study notes",
    "IGNOU notes PDF",
    "IGNOU BCA notes",
    "IGNOU MCA notes",
    "IGNOU programme notes",
  ],
  alternates: { canonical: "/notes" },
  openGraph: {
    title: "IGNOU Notes - Programme Wise Study Notes PDF",
    description: "Browse IGNOU notes by programme, semester and course code.",
    type: "website",
    url: "/notes",
  },
}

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

export default async function NotesPage() {
  let popularPrograms = FALLBACK_POPULAR
  let otherPrograms: { code: string; name: string; slug: string; count?: number }[] = FALLBACK_OTHER

  try {
    const [dbRows, allProgrammes] = await Promise.all([
      getDistinctProgrammes('notes'),
      Promise.resolve(getAllProgrammes()),
    ]) as [ProgrammeCountRow[], ReturnType<typeof getAllProgrammes>]

    if (dbRows.length >= 1) {
      popularPrograms = dbRows.slice(0, 5).map((row: ProgrammeCountRow) => ({
        code: row.programme,
        name: getProgrammeFullName(allProgrammes, row.programme),
        slug: row.programme.toLowerCase(),
        count: parseInt(row.count, 10),
      }))

      const popularCodes = new Set(popularPrograms.map(p => p.code))
      const restFromDb = dbRows.slice(5).map((row: ProgrammeCountRow) => ({
        code: row.programme,
        name: getProgrammeFullName(allProgrammes, row.programme),
        slug: row.programme.toLowerCase(),
        count: parseInt(row.count, 10),
      }))
      const fallbackFiltered = FALLBACK_OTHER.filter(p => !popularCodes.has(p.code))
      otherPrograms = [
        ...restFromDb,
        ...fallbackFiltered.filter(f => !restFromDb.some((r: { code: string }) => r.code === f.code)),
      ]
    }
  } catch {
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <SlidingNavbar />

      <div className="border-b border-blue-100 bg-white">
        <div className="container mx-auto grid gap-6 px-4 py-6 lg:grid-cols-[1fr_360px] lg:items-center lg:py-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-blue-100 bg-blue-50 px-3 py-1.5 text-blue-700">
              <GraduationCap className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wide">IGNOU Notes Library</span>
            </div>
            <h1 className="mt-4 max-w-3xl text-2xl font-black leading-tight text-slate-950 sm:text-4xl">
              Find programme-wise notes, AI study sheets, and downloadable PDFs faster.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Browse verified uploads and AI-published notes by programme, semester, and course code. Every approved note opens on a material page with a direct local download button.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Button asChild className="h-11 rounded-md bg-blue-700 font-bold hover:bg-blue-800">
                <Link href="/search?type=notes">
                  <Search className="h-4 w-4" />
                  Search Notes
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-11 rounded-md border-blue-200 bg-white font-bold text-blue-700 hover:bg-blue-50">
                <Link href="/ai-study-assistant?mode=summary">
                  <Sparkles className="h-4 w-4" />
                  Create AI Notes
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-lg border border-blue-100 bg-gradient-to-br from-blue-50 to-emerald-50 p-4 shadow-sm">
            <img
              src="/notes-hub-mark.svg"
              alt="Notes library preview"
              className="mx-auto h-52 w-full object-contain sm:h-64"
            />
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold text-slate-700">
              <span className="rounded-md bg-white px-2 py-2 shadow-sm">Course wise</span>
              <span className="rounded-md bg-white px-2 py-2 shadow-sm">PDF ready</span>
              <span className="rounded-md bg-white px-2 py-2 shadow-sm">AI notes</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 lg:py-12">
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {[
            { icon: BookMarked, title: "Organized", text: "Programme and course-code browsing" },
            { icon: Download, title: "Downloadable", text: "Files download from the app safely" },
            { icon: CheckCircle2, title: "Reviewed", text: "Uploaded notes appear after approval" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
                <item.icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-bold text-slate-950">{item.title}</span>
                <span className="block text-xs leading-5 text-slate-500">{item.text}</span>
              </span>
            </div>
          ))}
        </div>

        <ProgramDirectorySearch
          popularPrograms={popularPrograms}
          otherPrograms={otherPrograms}
          materialType="notes"
          basePath="/notes"
          placeholder="Search for programs, subjects, or note codes..."
          popularTitle="Popular Programs"
          popularDescription="Most downloaded notes by our students"
          allTitle="All Programs"
          allDescription="Browse notes for all IGNOU programs"
          countLabel="notes"
          cardColors={CARD_COLORS}
        />

        <div className="mt-10 rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Why Choose Our Notes?</h3>
            <p className="text-gray-600">Trusted by thousands of IGNOU students</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-blue-600 mb-2">500+</div>
              <div className="text-gray-600">Programs Covered</div>
            </div>
            <div>
              <div className="text-3xl lg:text-4xl font-bold text-green-600 mb-2">10K+</div>
              <div className="text-gray-600">Notes</div>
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

          <div className="mt-8 flex flex-col items-center justify-between gap-3 rounded-lg bg-slate-950 p-4 text-white sm:flex-row">
            <div>
              <p className="text-sm font-bold">Uploaded a note or generated one with AI?</p>
              <p className="mt-1 text-xs text-slate-300">Approved notes are searchable here and download through the fixed material download route.</p>
            </div>
            <Button asChild variant="outline" className="w-full shrink-0 rounded-md border-white/20 bg-transparent text-white hover:bg-white/10 sm:w-auto">
              <Link href="/materials">
                Upload / Manage
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
