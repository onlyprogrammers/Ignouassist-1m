"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, TrendingUp, FileText, Newspaper, Library, Trophy, ClipboardList, GraduationCap } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { SiteSearchBox } from "@/components/site-search-box"

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0)

  const slides = [
    {
      id: 1,
      title: "IGNOU Study Help for Every Semester",
      image: "/hero-slides/ignou-study-help.png",
      href: "/browse"
    },
    {
      id: 2,
      title: "Solved Assignments You Can Trust",
      image: "/hero-slides/solved-assignments.png",
      href: "/assignments"
    },
    {
      id: 3,
      title: "One Hub for Exams and Progress",
      image: "/hero-slides/exam-progress.png",
      href: "/gradecard"
    },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const quickChips = [
    { label: "Assignments", href: "/assignments", icon: FileText },
    { label: "Notes", href: "/notes", icon: Newspaper },
    { label: "Question Papers", href: "/ignou-previous-year-question-papers", icon: ClipboardList },
    { label: "Books", href: "/study-materials", icon: Library },
    { label: "Results", href: "/results", icon: Trophy },
    { label: "Grade Card", href: "/gradecard", icon: TrendingUp },
    { label: "Admission", href: "/admissions", icon: GraduationCap },
  ]

  return (
    <div className="relative h-auto bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
        }} />
      </div>

      <div className="relative z-10 container mx-auto px-1 pt-2 md:pt-2">
        <h1 className="sr-only">IGNOU Study Guide: Assignments, Notes, and Exam Resources</h1>
        <div className="mx-auto max-w-3xl rounded-xl border border-white/10 bg-white/95 p-1.5 shadow-2xl shadow-blue-950/30">
          <SiteSearchBox
            placeholder="Search subject code (BCS-012, MCS-011...)"
            buttonLabel=""
            inputClassName="border-0 bg-transparent focus-visible:ring-0"
          />
          <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide" aria-label="Popular study links">
            {quickChips.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                <chip.icon className="h-3 w-3" />
                {chip.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="relative h-full lg:h-[60vh] md:scale-[.9] flex items-center justify-center py-4 md:py-0">
        <div className="container mx-auto px-3 w-full">
          <Link
            href={slides[currentSlide].href}
            className="relative block aspect-[3/2] w-full overflow-hidden rounded-xl border border-blue-900/50 shadow-2xl shadow-blue-950/30 transition group"
            aria-label={slides[currentSlide].title}
          >
            <Image
              src={slides[currentSlide].image}
              alt={slides[currentSlide].title}
              fill
              priority={currentSlide === 0}
              sizes="100vw"
              
              className="sm:h-[60vw] md:scale-70 lg:scale-[.6] transition-transform lg:h-[50vw] duration-700 group-hover:scale-[1.02]"
            />
          </Link>
        </div>
      </div>

      <div className="absolute bottom-0 z-10 flex w-full items-center justify-center gap-2 pb-4 pt-1 md:gap-3">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Show previous slide"
          onClick={prevSlide}
          className="h-8 w-8 md:h-9 md:w-9 text-white border border-slate-600 hover:bg-slate-700/50 hover:border-slate-500 rounded-full transition-all duration-300"
        >
          <ChevronLeft className="h-3.5 w-3.5 md:h-4 md:w-4" />
        </Button>

        {/* Slide Indicators */}
        <div className="flex gap-1">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "bg-blue-500 w-4 md:w-5 h-1.5 md:h-2"
                  : "bg-slate-600 hover:bg-slate-500 w-1.5 md:w-2 h-1.5 md:h-2"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Show next slide"
          onClick={nextSlide}
          className="h-8 w-8 md:h-9 md:w-9 text-white border border-slate-600 hover:bg-slate-700/50 hover:border-slate-500 rounded-full transition-all duration-300"
        >
          <ChevronRight className="h-3.5 w-3.5 md:h-4 md:w-4" />
        </Button>
      </div>

      <div className="h-0.5 w-full bg-slate-700">
        <div
          className="h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all ease-linear"
          style={{ width: `${((currentSlide + 1) / slides.length) * 100}%`, transitionDuration: '5000ms' }}
        />
      </div>
    </div>
  )
}
