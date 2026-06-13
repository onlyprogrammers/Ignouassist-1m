import { Metadata } from 'next'
import { getCourseSummary, getProgrammeSummary, makeCourseSlug, makeProgrammeSlug } from '@/lib/ignou-papers'
import { NextResponse } from 'next/server'

export const metadata: Metadata = {
  title: 'Redirecting IGNOU Previous Papers',
  description: 'Redirecting legacy IGNOU previous papers links to the new programme and course pages.',
}

export default async function LegacyPreviousPapersRedirect({ params }: { params: { slug: string } }) {
  const slug = params.slug
  const normalizedCourse = makeCourseSlug(slug)
  const course = await getCourseSummary(normalizedCourse)
  if (course) {
    return NextResponse.redirect(new URL(`/previouspapers/course/${course.courseSlug}`, `${process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'}`))
  }

  const programme = await getProgrammeSummary(slug)
  if (programme) {
    return NextResponse.redirect(new URL(`/previouspapers/programme/${programme.programmeSlug}`, `${process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000'}`))
  }

  return (
    <html lang="en">
      <body className="bg-black text-white min-h-screen flex items-center justify-center px-4">
        <div className="max-w-xl rounded-3xl border border-slate-800 bg-slate-950 p-8 text-center">
          <h1 className="text-3xl font-semibold">Link not found</h1>
          <p className="mt-4 text-slate-400">
            The legacy question paper URL could not be redirected. Please use the new previous papers search to find the right course.
          </p>
          <a href="/previouspapers" className="mt-6 inline-flex rounded-full bg-slate-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-600">
            Go to previous papers homepage
          </a>
        </div>
      </body>
    </html>
  )
}
