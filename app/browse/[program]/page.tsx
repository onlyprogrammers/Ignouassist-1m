import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft, BookOpen, FileText, PenTool } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SlidingNavbar } from '@/components/sliding-navbar'
import Footer from '@/components/ui/footer'
import { previousPapersProgrammePath } from '@/lib/previous-paper-routes'

const programNames: Record<string, string> = {
  ba: 'BA',
  bca: 'BCA',
  bcom: 'B.Com',
  bsc: 'B.Sc',
  btech: 'B.Tech',
  ma: 'MA',
  mba: 'MBA',
  mca: 'MCA',
  mcom: 'M.Com',
  mtech: 'M.Tech',
}

function programLabel(slug: string) {
  return programNames[slug.toLowerCase()] || slug.replace(/-/g, ' ').toUpperCase()
}

export async function generateMetadata({ params }: { params: Promise<{ program: string }> }): Promise<Metadata> {
  const { program } = await params
  const label = programLabel(program)

  return {
    title: `${label} IGNOU Study Resources`,
    description: `Browse ${label} IGNOU assignments, notes, and previous question papers.`,
  }
}

export default async function BrowseProgramPage({ params }: { params: Promise<{ program: string }> }) {
  const { program } = await params
  const label = programLabel(program)
  const slug = program.toLowerCase()

  const links = [
    {
      title: 'Assignments',
      description: `Solved and ready-to-use ${label} assignments.`,
      href: `/assignments/category/${slug}`,
      icon: PenTool,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Study Notes',
      description: `Handpicked ${label} notes and exam preparation material.`,
      href: `/notes/category/${slug}`,
      icon: BookOpen,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Question Papers',
      description: `Previous papers and practice resources for ${label}.`,
      href: previousPapersProgrammePath(slug.replace(/[^a-z0-9]+/g, '')),
      icon: FileText,
      color: 'bg-violet-50 text-violet-700',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <SlidingNavbar />

      <main className="mx-auto max-w-5xl px-3 py-6 sm:px-4 lg:py-10">
        <Link href="/browse" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900">
          <ArrowLeft className="h-4 w-4" />
          Back to browse
        </Link>

        <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
          <Badge className="mb-3 bg-blue-100 text-blue-700 hover:bg-blue-100">{label}</Badge>
          <h1 className="text-2xl font-black tracking-tight text-slate-950 sm:text-4xl">{label} Study Resources</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Choose a resource type to browse IGNOU materials for this program.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {links.map((item) => (
              <Link key={item.title} href={item.href}>
                <Card className="h-full border-slate-200 bg-white transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg">
                  <CardContent className="p-4">
                    <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${item.color}`}>
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-base font-black text-slate-950">{item.title}</h2>
                    <p className="mt-2 text-sm leading-5 text-slate-600">{item.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
