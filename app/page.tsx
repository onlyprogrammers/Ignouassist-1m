'use client'


import Link from "next/link"
import { ProgrammeBanner } from "@/components/programme-banner"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SlidingNavbar } from "@/components/sliding-navbar"
import HeroSlider from "@/components/hero-slider"
import {
  BookOpen,
  FileText,
  GraduationCap,
  Users,
  Download,
  Calendar,
  Trophy,
  Search,
  CheckCircle,
  Star,
  ArrowRight,
  Zap,
  Shield,
  Clock,
  Award,
  TrendingUp,
  Heart,
  ChevronRight,
  BrainCircuit,
  FileQuestion,
  ListChecks,
  Video,
  MessageCircle,
} from "lucide-react"
import { use, useEffect, useState } from "react"
import box1 from '@/components/images/logos/box1.png'
import box2 from '@/components/images/logos/box2.png'
import box3 from '@/components/images/logos/box3.png'
import box4 from '@/components/images/logos/box4.png'
import box5 from '@/components/images/logos/box5.png'
import box6 from '@/components/images/logos/box6.png'
import box7 from '@/components/images/logos/box7.png'
import box8 from '@/components/images/logos/box8.png'
import Image from "next/image"
import ProductSlider from "@/components/product"
import BrowseMaterials from "@/components/browsemat"
import QuickLinks from "@/components/quicklinks"
import ResourceSuggestion from "@/components/ui/resourcesuggesion"
import { ResourceHubGrid } from "@/components/resource-section-page"
import { MAIN_RESOURCE_CATEGORIES } from "@/lib/resource-sections"

/* ─── Testimonials ────────────────────────────────────────────── */
const testimonials = [
  {
    name: "Priya Sharma",
    program: "B.Tech Student",
    avatar: "/placeholder.svg?height=80&width=80",
    avatarBg: "from-purple-200 to-purple-100",
    ring: "ring-purple-300",
    badge: { label: "Placed at Infosys", color: "bg-purple-50 text-purple-700" },
    badgeIcon: "🎓",
    comment: "The study materials are excellent and easy to understand. They helped me stay focused and score high!",
  },
  {
    name: "Rahul Singh",
    program: "BCA Graduate",
    avatar: "/placeholder.svg?height=80&width=80",
    avatarBg: "from-blue-200 to-blue-100",
    ring: "ring-blue-300",
    badge: { label: "University Topper", color: "bg-blue-50 text-blue-700" },
    badgeIcon: "🏆",
    comment: "Ignou Study Guide transformed my academic journey! Their assignments helped me score 85% consistently.",
  },
  {
    name: "Anjali Verma",
    program: "MA Student",
    avatar: "/placeholder.svg?height=80&width=80",
    avatarBg: "from-pink-200 to-pink-100",
    ring: "ring-pink-300",
    badge: { label: "Top Performer", color: "bg-pink-50 text-pink-700" },
    badgeIcon: "❤️",
    comment: "The study guide is super easy to follow and comprehensive. Highly recommended!",
  },
  {
    name: "Deepak Gupta",
    program: "MA Graduate",
    avatar: "/placeholder.svg?height=80&width=80",
    avatarBg: "from-green-200 to-green-100",
    ring: "ring-green-300",
    badge: { label: "Dean's List", color: "bg-green-50 text-green-700" },
    badgeIcon: "🎓",
    comment: "Affordable pricing, excellent quality, and amazing support. The synopsis help was invaluable!",
  },
]

function TestimonialsSection() {
  const [active, setActive] = useState(0)
  const count = testimonials.length
  const prev = () => setActive((a) => (a - 1 + count) % count)
  const next = () => setActive((a) => (a + 1) % count)

  // visible indices: prev, active, next
  const indices = [
    (active - 1 + count) % count,
    active,
    (active + 1) % count,
  ]

  return (
    <section className="relative overflow-hidden py-10 px-4"
      style={{ background: "linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0f9ff 100%)" }}>
      {/* soft blobs */}
      <div className="pointer-events-none absolute -left-24 top-0 h-64 w-64 rounded-full bg-blue-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-purple-100/60 blur-3xl" />

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
            <Star className="h-3.5 w-3.5 fill-green-500 text-green-500" />
            Student Success Stories
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            What Our Students Say
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Real stories from real students who achieved their<br className="hidden sm:block" /> dreams with our help
          </p>
        </div>

        {/* Cards row */}
        <div className="relative flex items-center justify-center gap-4">
          {/* Left arrow */}
          <button
            onClick={prev}
            className="absolute -left-2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white shadow-md transition hover:bg-slate-50 md:-left-6"
          >
            <ChevronRight className="h-4 w-4 rotate-180 text-slate-600" />
          </button>

          {/* Cards */}
          <div className="flex w-full items-center justify-center gap-3 md:gap-5">
            {indices.map((tIdx, pos) => {
              const t = testimonials[tIdx]
              const isCenter = pos === 1
              return (
                <div
                  key={tIdx}
                  onClick={() => !isCenter && setActive(tIdx)}
                  className={`
                    flex-shrink-0 cursor-pointer rounded-3xl border text-center transition-all duration-300
                    ${isCenter
                      ? "z-10 w-[230px] border-blue-200 bg-white/70 shadow-xl backdrop-blur-md scale-100 md:w-[280px]"
                      : "z-0 hidden w-[200px] border-slate-200/60 bg-white/40 shadow-sm backdrop-blur-sm scale-95 opacity-70 md:flex md:flex-col md:w-[230px]"
                    }
                  `}
                  style={{ display: isCenter ? "flex" : undefined, flexDirection: "column" }}
                >
                  <div className="flex flex-col items-center px-5 py-6">
                    {/* Avatar */}
                    <div className={`relative mb-3 h-16 w-16 rounded-full bg-gradient-to-br ${t.avatarBg} ring-4 ${t.ring} shadow-md`}>
                      <img src={t.avatar} alt={t.name} className="h-full w-full rounded-full object-cover" />
                      {/* Verified badge */}
                      <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-blue-600 px-2 py-0.5 text-[9px] font-bold text-white shadow">
                        ✓ Verified
                      </span>
                    </div>

                    {/* Stars */}
                    <div className="mt-3 flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>

                    {/* Comment */}
                    <p className="mt-3 text-[12px] italic leading-relaxed text-slate-600 line-clamp-4">
                      &ldquo;{t.comment}&rdquo;
                    </p>

                    {/* Name */}
                    <h4 className="mt-3 text-sm font-extrabold text-slate-900">{t.name}</h4>
                    <p className="text-xs font-semibold text-blue-600">{t.program}</p>

                    {/* Achievement badge */}
                    <span className={`mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold ${t.badge.color}`}>
                      <span>{t.badgeIcon}</span> {t.badge.label}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right arrow */}
          <button
            onClick={next}
            className="absolute -right-2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white shadow-md transition hover:bg-slate-50 md:-right-6"
          >
            <ChevronRight className="h-4 w-4 text-slate-600" />
          </button>
        </div>

        {/* Dot indicators */}
        <div className="mt-6 flex justify-center gap-2">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === active ? "w-6 bg-blue-600" : "w-2 bg-slate-300"
              }`}
            />
          ))}
        </div>

        {/* Stats bar */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: Users,      value: "25,000+", label: "Happy Students",  color: "text-blue-600",   bg: "bg-blue-50"   },
            { icon: Star,       value: "4.8/5",   label: "Average Rating",  color: "text-yellow-500", bg: "bg-yellow-50" },
            { icon: Trophy,     value: "98%",      label: "Success Rate",    color: "text-orange-500", bg: "bg-orange-50" },
            { icon: BookOpen,   value: "10+",      label: "Study Resources", color: "text-indigo-600", bg: "bg-indigo-50" },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/60 px-4 py-3 backdrop-blur-sm shadow-sm">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.bg}`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <p className={`text-lg font-extrabold leading-none ${s.color}`}>{s.value}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {



  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50" style={{ userSelect: 'none' }}>
      <SlidingNavbar />

      {/* Hero Slider */}
      <HeroSlider />

     

      {/* Services Grid */}
      <section className="py-4 px-4 bg-white relative">
        <div className="container mx-auto">
          <div className="text-center mb-2">
            <Badge className="mb-2 bg-blue-100 text-blue-700">Our Services</Badge>
            <h2 className="text-xl md:text-5xl font-bold text-gray-900 mb-2">
              Everything You Need for
              <span className="text-blue-600"> IGNOU Success</span>
            </h2>

          </div>

          {/* Mobile: 2-column grid, Desktop: 4-column grid */}
          <div className="grid grid-cols-4 md:grid-cols-4 lg:grid-cols-5 gap-3 lg:gap-8">
            {[
              {
                icon: Trophy,
                title: "Grade Cards",
                description: "Easy access to results and academic progress tracking",
                color: "red",
                badge: "Real-time",
                image: box5,
                href: "/gradecard"
              },
              {
                icon: FileText,
                title: "Premium Assignments",
                description: "Expert-written assignments with guaranteed high scores",
                color: "blue",
                badge: "Most Popular",
                image: box1,
                href: "/assignments"
              },
              {
                icon: BookOpen,
                title: "Study Notes",
                description: "Comprehensive notes simplified for easy understanding",
                color: "green",
                badge: "Free Available",
                image: box2,
                href: "/notes"
              },
              {
                icon: Search,
                title: "Synopsis Help",
                description: "Expert guidance for project work and dissertations",
                color: "purple",
                badge: "Expert Support",
                image: box3,
                href: "/synopsis"
              },
              {
                icon: Download,
                title: "Study Materials",
                description: "Books, papers, and resources for comprehensive preparation",
                color: "orange",
                badge: "Instant Access",
                image: box4,
                href: "/study-materials"
              },

              {
                icon: Calendar,
                title: "Exam Resources",
                description: "Date sheets, results, hall tickets, and grade cards",
                color: "indigo",
                badge: "Always Updated",
                image: box6,
                href: "/exam-resources"
              },
              {
                icon: BrainCircuit,
                title: "AI Study Assistant",
                description: "Doubt solver, notes, MCQs, and flashcards powered by AI",
                color: "violet",
                badge: "New",
                image: box7,
                href: "/ai-study-assistant"
              },
              {
                icon: GraduationCap,
                title: "Career Guidance",
                description: "Professional counseling for your future career path",
                color: "pink",
                badge: "Expert Advice",
                image: box8,
                href: "/career-guidance"
              },
              {
                icon: FileQuestion,
                title: "Important Questions",
                description: "Repeated questions and last-minute revision lists",
                color: "amber",
                badge: "Exam Prep",
                image: box3,
                href: "/important-questions"
              },
              {
                icon: ListChecks,
                title: "Practice Material",
                description: "MCQs, mock tests, and flashcards for exam practice",
                color: "cyan",
                badge: "Practice",
                image: box4,
                href: "/practice"
              },
              {
                icon: Video,
                title: "Video Resources",
                description: "Topic explanations linked to course notes",
                color: "rose",
                badge: "Coming Soon",
                image: box5,
                href: "/videos"
              },
            ].map((service, index) => (
              <Card
                key={index}
                className="group hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 shadow-lg overflow-hidden bg-gradient-to-br from-white to-gray-50 gap-1"
              >
                <Link
                  href={service.href}
                  className=""
                >
                  <div className="relative overflow-hidden">
                    <Image
                      src={service.image}
                      alt={service.title}
                      className="w-full h-34 lg:h-32 object-cover group-hover:scale-110 transition-transform duration-500"
                      sizes="150px"
                      placeholder="blur"
                    />
                    <div className="absolute right-auto top-0 md:top-1 md:right-1 lg:top-2 lg:right-2">
                      <Badge
                        className={`text-[9px] invisible md:visible lg:visible lg:text-sm bg-${service.color}-100 text-${service.color}-700 border-${service.color}-200`}

                      >
                        {service.badge}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="text-center p-2 lg:p-2">
                    <div
                      className={` flex flex w-[max-content] translate-x-[-10px] gap-1 h-auto lg:w-[max-content] lg:h-8 mx-auto mb-0 lg:mb-2 rounded-full bg-gradient-to-r from-${service.color}-100 to-${service.color}-200 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                    >
                      <service.icon className={`h-3 w-3 lg:h-4 lg:w-4 text-${service.color}-600`} />
                      <CardTitle className="text-[7px] lg:text-lg mb-0 lg:mb-2 group-hover:text-blue-600 transition-colors" style={{ height: 'max-content' }}>
                        {service.title}
                      </CardTitle>
                    </div>



                  </CardHeader>
                </Link>

              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Assignments section */}
      <section className="py-6 px-4 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 border-2 border-blue-300 flex items-center justify-center shadow-lg">
              <span className="text-xs">📚</span>
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-gray-900">
                Latest <span className="text-blue-600">Assignments</span>
              </h2>
              <p className="text-sm text-gray-600">Get the most recent assignments for various IGNOU programs</p>
            </div>
          </div>
          <ProductSlider />
        </div>
      </section>

      <BrowseMaterials />

      <ResourceHubGrid
        title="Complete IGNOU Resource Hub"
        subtitle="Every resource type in one place — we add and improve content every week."
        categories={MAIN_RESOURCE_CATEGORIES.map((cat) => ({
          title: cat.title,
          description: cat.description,
          href: cat.href,
          icon: cat.icon,
          badge: cat.items[0]?.badge,
        }))}
      />

      <ResourceSuggestion />

      <QuickLinks />

      {/* Features Section */}
      <section className="px-3 py-1 sm:px-4 sm:py-8 bg-gradient-to-br from-blue-900 via-indigo-800 to-teal-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto relative z-10">

          {/* ── MOBILE layout (< lg) ── */}
          <div className="lg:hidden">
            {/* Header */}
            <Badge className="mb-2 bg-white/20 text-white border-white/30 text-[10px] px-2 py-0.5">
              <Shield className="h-2.5 w-2.5 mr-1 text-yellow-300" /> Why Choose Us
            </Badge>
            <h4 className="text-xl font-bold mb-1 leading-tight">
              Why 50,000+ Students
              <span className="text-yellow-300"> Trust Us</span>
            </h4>
            <p className="mb-3 text-[11px] leading-snug text-white/70">
              Fast access, verified materials, and student support built around IGNOU exam cycles.
            </p>

            {/* Stats 2×2 grid */}
            <div className="grid grid-cols-2 gap-1.5 mb-2 items-start">
              {[
                { label: "Students Helped", value: "50,000+", icon: Users,      color: "text-yellow-300" },
                { label: "Success Rate",    value: "95%",     icon: TrendingUp,  color: "text-green-400"  },
                { label: "Courses Covered", value: "500+",    icon: BookOpen,    color: "text-purple-300" },
                { label: "Years Experience",value: "10+",     icon: Award,       color: "text-green-400"  },
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 backdrop-blur-sm">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/20">
                    <stat.icon className={`h-3 w-3 ${stat.color}`} />
                  </div>
                  <div>
                    <p className={`text-sm font-bold leading-none ${stat.color}`}>{stat.value}</p>
                    <p className="mt-0.5 text-[10px] text-white/65 leading-tight">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Feature rows */}
            <div className="flex flex-col gap-1.5 mb-2">
              {[
                {
                  icon: CheckCircle,
                  iconBg: "bg-indigo-500/40",
                  title: "Quality Guaranteed",
                  description: "All materials reviewed by experts with 95% success rate",
                },
                {
                  icon: Clock,
                  iconBg: "bg-purple-500/40",
                  title: "Lightning Fast Delivery",
                  description: "Get your assignments within 24 hours with priority support",
                },
                {
                  icon: Shield,
                  iconBg: "bg-teal-500/40",
                  title: "100% Secure & Confidential",
                  description: "Your data is protected with bank-level security measures",
                },
                {
                  icon: Heart,
                  iconBg: "bg-pink-500/40",
                  title: "Student-First Approach",
                  description: "Dedicated support team available 24/7 for your success",
                },
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 backdrop-blur-sm">
                  <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${feature.iconBg}`}>
                    <feature.icon className="h-3.5 w-3.5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[12px] text-white leading-tight">{feature.title}</p>
                    <p className="text-[10px] text-white/60 mt-0.5 leading-tight">{feature.description}</p>
                  </div>
                  <ChevronRight className="h-3 w-3 shrink-0 text-white/40" />
                </div>
              ))}
            </div>

            {/* Need help bar */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/20">
                  <Users className="h-3 w-3 text-white" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-white leading-tight">Need help?</p>
                  <p className="text-[10px] text-white/60 leading-tight">Our team is here 24/7.</p>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-yellow-300 px-3 py-1 text-[11px] font-bold text-slate-900 transition hover:bg-yellow-200"
              >
                Contact Us <MessageCircle className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* ── DESKTOP layout (≥ lg) ── */}
          <div className="hidden lg:grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            {/* Left column */}
            <div>
              <Badge className="mb-4 bg-white/20 text-white border-white/30 text-xs px-3 py-1">
                <Shield className="h-3 w-3 mr-1.5 text-yellow-300" /> Why Choose Us
              </Badge>
              <h4 className="text-4xl font-extrabold mb-3 leading-tight">
                Why 50,000+ Students<br />
                <span className="text-yellow-300">Trust Us</span>
              </h4>
              <p className="mb-6 text-sm text-white/75 max-w-md">
                Fast access, verified materials, and student support built around IGNOU exam cycles.
              </p>
              {/* Feature rows */}
              <div className="flex flex-col gap-2">
                {[
                  {
                    icon: CheckCircle,
                    iconBg: "bg-indigo-500/40",
                    title: "Quality Guaranteed",
                    description: "All materials reviewed by experts with 95% success rate",
                  },
                  {
                    icon: Clock,
                    iconBg: "bg-purple-500/40",
                    title: "Lightning Fast Delivery",
                    description: "Get your assignments within 24 hours with priority support",
                  },
                  {
                    icon: Shield,
                    iconBg: "bg-teal-500/40",
                    title: "100% Secure & Confidential",
                    description: "Your data is protected with bank-level security measures",
                  },
                  {
                    icon: Heart,
                    iconBg: "bg-pink-500/40",
                    title: "Student-First Approach",
                    description: "Dedicated support team available 24/7 for your success",
                  },
                ].map((feature, index) => (
                  <div key={index} className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm hover:bg-white/15 transition">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${feature.iconBg}`}>
                      <feature.icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-white">{feature.title}</p>
                      <p className="text-xs text-white/60 mt-0.5">{feature.description}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-white/40" />
                  </div>
                ))}
              </div>
              {/* Need help bar */}
              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
                    <Users className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-white">Need help?</span>
                    <span className="text-sm text-white/70"> Our team is here 24/7 to support you.</span>
                  </div>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-yellow-300 px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-yellow-200"
                >
                  Contact Us <MessageCircle className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right column — Stats */}
            <div className="rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
              <h4 className="mb-4 text-center text-xl font-bold">Student Success Stats</h4>
              <div className="grid grid-cols-2 gap-3 items-start">
                {[
                  { label: "Students Helped", value: "50,000+", icon: Users,      color: "text-yellow-300" },
                  { label: "Success Rate",    value: "95%",     icon: TrendingUp,  color: "text-green-400"  },
                  { label: "Courses Covered", value: "500+",    icon: BookOpen,    color: "text-purple-300" },
                  { label: "Years Experience",value: "10+",     icon: Award,       color: "text-green-400"  },
                ].map((stat, index) => (
                  <div key={index} className="rounded-2xl bg-white/10 p-4 text-center group hover:bg-white/15 transition">
                    <stat.icon className={`h-8 w-8 mx-auto mb-2 ${stat.color} group-hover:scale-110 transition-transform`} />
                    <div className={`text-2xl font-extrabold mb-1 ${stat.color}`}>{stat.value}</div>
                    <p className="text-xs text-white/70">{stat.label}</p>
                  </div>
                ))}
              </div>
              {/* Trust badges */}
              <div className="mt-3 flex items-center justify-around rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5">
                {[
                  { icon: CheckCircle, label: "Verified", sub: "Materials" },
                  { icon: Award,       label: "Expert",   sub: "Reviewed"  },
                  { icon: Clock,       label: "24/7",     sub: "Support"   },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <item.icon className="h-4 w-4 text-yellow-300 shrink-0" />
                    <div className="text-center">
                      <p className="text-xs font-semibold text-white leading-tight">{item.label}</p>
                      <p className="text-[10px] text-white/60 leading-tight">{item.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Testimonials */}
      <TestimonialsSection />

      {/* CTA Section */}
      <section className="py-10 px-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="container mx-auto text-center relative z-10">
          <h3 className="text-2xl md:text-5xl font-bold mb-3 leading-tight">
            Ready to Start Your
            <span className="text-yellow-300"> Success Story?</span>
          </h3>
          <p className="text-sm mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
            Join thousands of successful students and get access to premium study materials, expert guidance, and 24/7
            support for your IGNOU journey
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button
                size="sm"
                variant="secondary"
                className="text-sm px-8 py-4 bg-white text-blue-600 hover:bg-gray-100 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
              >
                <Zap className="mr-2 h-5 w-5" />
                Start Free Trial
              </Button>
            </Link>
            <Link href="/contact">
              <Button
                size="sm"
                variant="outline"
                className="text-sm px-8 py-4 text-white border-white/50 hover:bg-white/10 hover:border-white transform hover:scale-105 transition-all duration-300 bg-transparent"
              >
                <Users className="mr-2 h-5 w-5" />
                Talk to Expert
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-6 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center space-x-2 mb-3">
                <GraduationCap className="h-6 w-6 text-blue-400" />
                <span className="text-xl font-bold">Ignou Study Guide</span>
              </div>
              <p className="text-gray-400 mb-3 leading-relaxed text-sm">
                Your trusted partner for IGNOU academic success. We provide quality study materials, expert guidance,
                and comprehensive support to help you achieve your educational goals.
              </p>
              <div className="flex space-x-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="text-gray-400 ml-2 text-sm">4.8/5 (2,500+ reviews)</span>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3 text-base">Quick Links</h4>
              <ul className="space-y-1 text-gray-400">
                {["Assignments", "Study Notes", "Synopsis Help", "Grade Cards", "Exam Updates"].map((item) => (
                  <li key={item}>
                    <Link href="#" className="hover:text-white transition-colors flex items-center space-x-2 text-sm">
                      <ArrowRight className="h-3 w-3" />
                      <span>{item}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-3 text-base">Support</h4>
              <ul className="space-y-1 text-gray-400">
                {["Help Center", "Contact Us", "FAQ", "Live Chat", "WhatsApp Support"].map((item) => (
                  <li key={item}>
                    <Link href="#" className="hover:text-white transition-colors flex items-center space-x-2 text-sm">
                      <ArrowRight className="h-3 w-3" />
                      <span>{item}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-3 text-base">Contact Info</h4>
              <div className="space-y-2 text-gray-400">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-xs">📞</span>
                  </div>
                  <span className="text-sm">+91 9876543210</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                    <span className="text-xs">📧</span>
                  </div>
                  <span className="text-sm">support@ignouHub.com</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-xs">📍</span>
                  </div>
                  <span className="text-sm">New Delhi, India</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-6 pt-4 text-center text-gray-400">
            <p className="text-sm">&copy; 2024 Ignou Study Guide. All rights reserved. Made with ❤️ for IGNOU students.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
