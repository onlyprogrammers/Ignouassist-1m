'use client'

import Link from 'next/link'
import {
  ArrowRight,
  BookOpenCheck,
  GraduationCap,
  Handshake,
  Linkedin,
  Mail,
  Map,
  MessageCircle,
  SearchCheck,
  Sparkles,
  Target,
} from 'lucide-react'
import { SlidingNavbar } from '@/components/sliding-navbar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const guidanceCards = [
  {
    title: 'Career Path Mapping',
    copy: 'Choose options after BA, BCOM, BCA, MCA, MBA, MA, MSW and other IGNOU programmes.',
    icon: Map,
    href: 'https://www.ncs.gov.in/',
  },
  {
    title: 'Resume & LinkedIn Review',
    copy: 'Build a clean profile, project section, and application-ready resume for internships or jobs.',
    icon: Linkedin,
    href: 'https://www.linkedin.com/learning/',
  },
  {
    title: 'Skill Plan',
    copy: 'Shortlist certificates, software skills, communication practice, and portfolio tasks by programme.',
    icon: Target,
    href: 'https://www.swayam.gov.in/',
  },
  {
    title: 'Interview Preparation',
    copy: 'Practice HR questions, subject basics, job-specific tasks, and confidence-building mock rounds.',
    icon: SearchCheck,
    href: 'https://www.apprenticeshipindia.gov.in/',
  },
]

const roadMap = [
  'Identify your IGNOU programme outcome and preferred job role.',
  'Pick 2 practical skills and create a 30-day learning routine.',
  'Prepare a one-page resume with projects, assignments, and certifications.',
  'Apply weekly through NCS, LinkedIn, company career pages, and internships.',
]

const quickLinks = [
  { label: 'National Career Service', href: 'https://www.ncs.gov.in/' },
  { label: 'SWAYAM Courses', href: 'https://www.swayam.gov.in/' },
  { label: 'Apprenticeship India', href: 'https://www.apprenticeshipindia.gov.in/' },
  { label: 'IGNOU Official Site', href: 'https://www.ignou.ac.in/' },
]

export default function CareerGuidancePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <SlidingNavbar />

      <section className="border-b bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:grid-cols-[1.1fr_0.9fr] md:items-center lg:py-12">
          <div>
            <Badge className="mb-3 bg-blue-100 text-blue-700">IGNOU Career Guidance</Badge>
            <h1 className="max-w-3xl text-3xl font-black leading-tight text-slate-950 md:text-5xl">
              Plan your next step after your IGNOU programme
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 md:text-base">
              Get a practical career direction, skill roadmap, resume support, and trusted links for jobs,
              internships, certificates, and interview preparation.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/contact">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Talk to a Counsellor
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/resources">
                  <BookOpenCheck className="mr-2 h-4 w-4" />
                  Explore Study Resources
                </Link>
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-gradient-to-br from-slate-900 to-blue-800 p-5 text-white shadow-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/15">
                <GraduationCap className="h-6 w-6 text-yellow-300" />
              </div>
              <div>
                <p className="text-sm text-white/70">Career readiness score</p>
                <p className="text-3xl font-black">4 steps</p>
              </div>
            </div>
            <div className="grid gap-2">
              {roadMap.map((item, index) => (
                <div key={item} className="flex gap-3 rounded-lg bg-white/10 p-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-xs font-black text-slate-950">
                    {index + 1}
                  </span>
                  <span className="text-white/90">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-7">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-slate-950">Career Support Areas</h2>
            <p className="mt-1 text-sm text-slate-600">Focused help for IGNOU learners who want a job-ready plan.</p>
          </div>
          <Badge variant="outline" className="hidden border-emerald-200 bg-emerald-50 text-emerald-700 sm:inline-flex">
            Updated for 2026 learners
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {guidanceCards.map((card) => (
            <a
              key={card.title}
              href={card.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition group-hover:bg-blue-600 group-hover:text-white">
                <card.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-950">{card.title}</h3>
              <p className="mt-2 line-clamp-4 text-sm leading-6 text-slate-600">{card.copy}</p>
              <span className="mt-3 inline-flex items-center text-xs font-bold text-blue-700">
                Open resource <ArrowRight className="ml-1 h-3 w-3 transition group-hover:translate-x-1" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-8 lg:grid-cols-[1fr_360px]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <h2 className="text-xl font-black text-slate-950">Recommended IGNOU Career Tracks</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ['BCA / MCA', 'Web development, data analytics, cloud support, QA testing'],
              ['BA / MA', 'Teaching prep, content writing, social research, civil services foundation'],
              ['BCOM / MCOM', 'Accounting, taxation, banking operations, financial analysis'],
              ['MBA / PG Diplomas', 'Operations, HR, marketing, project coordination, business analytics'],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-lg bg-slate-50 p-4">
                <h3 className="font-bold text-slate-950">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{copy}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Useful Links</h2>
          <div className="mt-4 space-y-2">
            {quickLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                {item.label}
                <ArrowRight className="h-4 w-4" />
              </a>
            ))}
          </div>
          <div className="mt-5 rounded-lg bg-blue-50 p-4">
            <p className="text-sm font-bold text-blue-900">Need personal guidance?</p>
            <p className="mt-1 text-xs leading-5 text-blue-800">Share your programme, year, and target role. We can suggest a focused path.</p>
            <div className="mt-3 flex gap-2">
              <Button asChild size="sm" className="h-8">
                <Link href="/contact"><Mail className="mr-1 h-3.5 w-3.5" /> Contact</Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="h-8 bg-white">
                <Link href="/faq"><Handshake className="mr-1 h-3.5 w-3.5" /> FAQ</Link>
              </Button>
            </div>
          </div>
        </aside>
      </section>
    </main>
  )
}
