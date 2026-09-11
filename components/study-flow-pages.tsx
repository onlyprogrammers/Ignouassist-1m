"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  FileQuestion,
  FileText,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  Play,
  Search,
  Send,
  Sparkles,
  User,
  Video,
} from "lucide-react"

type PageKind =
  | "programme"
  | "course-list"
  | "course-dashboard"
  | "unit"
  | "notes"
  | "assignment"
  | "pyqs"
  | "mcqs"
  | "flashcards"
  | "video-lessons"
  | "audio-lessons"
  | "ai-tutor"
  | "study-planner"
  | "student-dashboard"
  | "blog-articles"

const routeItems = [
  { href: "/programme", label: "Programme", icon: GraduationCap, kind: "programme" },
  { href: "/course-list", label: "Courses", icon: BookOpen, kind: "course-list" },
  { href: "/course-dashboard", label: "Dashboard", icon: LayoutDashboard, kind: "course-dashboard" },
  { href: "/unit", label: "Unit", icon: FileText, kind: "unit" },
  { href: "/course-notes", label: "Notes", icon: BookOpen, kind: "notes" },
  { href: "/assignment", label: "Assignment", icon: FileText, kind: "assignment" },
  { href: "/pyqs", label: "PYQs", icon: FileQuestion, kind: "pyqs" },
  { href: "/mock-test", label: "Mock Test", icon: ListChecks, kind: "mcqs" },
  { href: "/flashcards", label: "Flashcards", icon: Sparkles, kind: "flashcards" },
  { href: "/video-lessons", label: "Videos", icon: Video, kind: "video-lessons" },
  { href: "/audio-lessons", label: "Audio", icon: Headphones, kind: "audio-lessons" },
  { href: "/ai-tutor", label: "AI Tutor", icon: Bot, kind: "ai-tutor" },
  { href: "/study-planner", label: "Planner", icon: CalendarDays, kind: "study-planner" },
  { href: "/student-dashboard", label: "Student", icon: User, kind: "student-dashboard" },
  { href: "/blog-articles", label: "Articles", icon: MessageCircle, kind: "blog-articles" },
]

const courseLinks = [
  { href: "/course-notes", label: "Notes", icon: BookOpen, sub: "Unit-wise notes" },
  { href: "/assignment", label: "Assignments", icon: FileText, sub: "Solved tasks" },
  { href: "/pyqs", label: "PYQs", icon: FileQuestion, sub: "Previous papers" },
  { href: "/mock-test", label: "MCQs", icon: ListChecks, sub: "Practice quiz" },
  { href: "/flashcards", label: "Flashcards", icon: Sparkles, sub: "Quick recall" },
  { href: "/video-lessons", label: "Videos", icon: Video, sub: "Watch lessons" },
  { href: "/audio-lessons", label: "Audio", icon: Headphones, sub: "Listen and revise" },
  { href: "/ai-tutor", label: "AI Tutor", icon: Bot, sub: "Ask doubts" },
]

function Shell({ kind, children }: { kind: PageKind; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f5fbff] px-3 py-4 text-[#001b93] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-3 flex items-center justify-between gap-2 text-[11px] font-bold text-blue-700">
          <Link href="/" className="inline-flex items-center gap-1 rounded-md border border-blue-100 bg-white px-2 py-1">
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <Link href="/programme" className="rounded-md border border-blue-100 bg-white px-2 py-1">
            Study Flow
          </Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-[230px_1fr]">
          <nav className="rounded-md border border-[#bfe2fb] bg-[#eaf7ff] p-2 shadow-sm">
            <div className="mb-2 px-1 text-[13px] font-black">Course Navigation</div>
            <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
              {routeItems.map((item) => {
                const active = item.kind === kind
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex min-h-9 items-center gap-2 rounded-md border px-2 py-1.5 text-[11px] font-bold transition ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-blue-100 bg-white text-blue-800 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </nav>
          <section className="rounded-md border border-[#bfe2fb] bg-[#eaf7ff] p-2 shadow-sm sm:p-3">
            {children}
          </section>
        </div>
      </div>
    </main>
  )
}

function PageTitle({ number, title, subtitle }: { number?: string; title: string; subtitle?: string }) {
  return (
    <header className="mb-2">
      <h1 className="text-lg font-black leading-tight tracking-normal sm:text-xl">
        {number ? `${number}. ` : ""}
        {title}
      </h1>
      {subtitle ? <p className="mt-1 text-[13px] font-black leading-tight">{subtitle}</p> : null}
    </header>
  )
}

function Tabs({ items, active = 0 }: { items: string[]; active?: number }) {
  return (
    <div className="mb-2 flex flex-wrap gap-1.5">
      {items.map((item, index) => (
        <button
          key={item}
          className={`rounded-md border px-3 py-2 text-[11px] font-bold shadow-sm ${
            index === active ? "border-blue-600 bg-blue-600 text-white" : "border-blue-100 bg-white text-blue-800"
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  )
}

function SelectBox({ children }: { children: React.ReactNode }) {
  return (
    <button className="flex h-9 min-w-32 items-center justify-between gap-3 rounded-md border border-blue-100 bg-white px-3 text-left text-[11px] font-bold text-blue-800 shadow-sm">
      {children}
      <ChevronDown className="h-3.5 w-3.5" />
    </button>
  )
}

function SmallCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-md border border-blue-100 bg-white p-3 shadow-sm ${className}`}>{children}</div>
}

function ProgrammePage() {
  const programmes = ["BCA", "MCA", "BAG", "BCOM", "MBA", "MEG"]
  return (
    <>
      <PageTitle number="2" title="Programme Page" subtitle="Select Your Programme" />
      <div className="mb-2 flex items-center gap-2 rounded-md border border-blue-100 bg-white px-3 py-2">
        <Search className="h-4 w-4 text-blue-600" />
        <span className="text-[12px] font-semibold text-blue-400">Search programme...</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {programmes.map((code) => (
          <Link key={code} href="/course-list" className="rounded-md border border-blue-100 bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[15px] font-black">{code}</p>
                <p className="text-[11px] font-semibold text-blue-500">IGNOU programme courses</p>
              </div>
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}

function CourseListPage() {
  const courses = ["MCS-011", "MCS-012", "MCS-013", "MCS-014", "MCS-015"]
  return (
    <>
      <PageTitle number="3" title="Course List" subtitle="BCA Courses" />
      <Tabs items={["Semester 1", "Semester 2", "All Courses"]} />
      <div className="grid gap-2">
        {courses.map((course, index) => (
          <Link key={course} href="/course-dashboard" className="flex items-center justify-between rounded-md border border-blue-100 bg-white p-3 shadow-sm">
            <div>
              <p className="text-[14px] font-black">{course}</p>
              <p className="text-[11px] font-semibold text-blue-500">
                {index === 0 ? "Computer Basics and PC Software" : "Course resources and lessons"}
              </p>
            </div>
            <ChevronRight className="h-4 w-4" />
          </Link>
        ))}
      </div>
    </>
  )
}

function CourseDashboardPage() {
  return (
    <>
      <PageTitle number="4" title="Course Dashboard" subtitle="MCS-011 Computer Basics" />
      <SmallCard className="mb-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[12px] font-black">Progress</p>
            <p className="text-[11px] font-semibold text-blue-500">3 of 5 units completed</p>
          </div>
          <span className="text-[18px] font-black">62%</span>
        </div>
        <div className="mt-2 h-3 rounded-full bg-blue-100">
          <div className="h-3 w-[62%] rounded-full bg-green-500" />
        </div>
      </SmallCard>
      <div className="grid gap-2 sm:grid-cols-2">
        {courseLinks.map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.href} href={item.href} className="rounded-md border border-blue-100 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13px] font-black">{item.label}</p>
                  <p className="text-[11px] font-semibold text-blue-500">{item.sub}</p>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}

function UnitPage() {
  const units = ["Introduction to Computers", "Problem Solving", "Algorithms", "C Programming Basics", "Control Structures"]
  return (
    <>
      <PageTitle number="5" title="Unit Page" subtitle="MCS-011 Units" />
      <div className="grid gap-2">
        {units.map((unit, index) => (
          <SmallCard key={unit}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-black">Unit {index + 1}</p>
                <p className="text-[11px] font-semibold text-blue-500">{unit}</p>
              </div>
              <Link href="/course-notes" className="rounded-md bg-blue-600 px-3 py-2 text-[11px] font-bold text-white">
                Open
              </Link>
            </div>
          </SmallCard>
        ))}
      </div>
    </>
  )
}

function NotesPage() {
  return (
    <>
      <PageTitle number="6" title="Notes Page" subtitle="MCS-011 Unit 1 Notes" />
      <Tabs items={["Summary", "Key Points", "Mind Map", "Download"]} />
      <SmallCard>
        <h2 className="text-[14px] font-black">Introduction to Computers</h2>
        <p className="mt-1 text-[12px] font-semibold leading-5 text-blue-900">
          A computer is an electronic device that accepts input, processes data, stores information, and produces useful output.
        </p>
        <div className="mt-2 grid gap-1">
          {["Input and output devices", "CPU, memory, and storage", "Software and operating systems"].map((item) => (
            <div key={item} className="flex items-center gap-2 rounded-md bg-blue-50 px-2 py-1.5 text-[11px] font-bold">
              <Check className="h-3.5 w-3.5 text-green-600" />
              {item}
            </div>
          ))}
        </div>
      </SmallCard>
      <Link href="/assignment" className="mt-2 flex justify-center rounded-md bg-blue-600 px-3 py-2 text-[12px] font-bold text-white">
        Continue to Assignment
      </Link>
    </>
  )
}

function AssignmentPage() {
  return (
    <>
      <PageTitle number="7" title="Assignment Page" subtitle="MCS-011 Assignments" />
      <Tabs items={["Assignment 1", "Assignment 2", "Guidance", "FAQ"]} />
      <SmallCard>
        <h2 className="mb-1 text-[14px] font-black">Assignment 1</h2>
        <p className="text-[11px] font-bold">Session: July 2024 - January 2025</p>
        <ol className="mt-2 space-y-1 text-[12px] font-semibold leading-5 text-blue-900">
          <li>Q1. What is a computer? Explain its main components.</li>
          <li>Q2. Define problem solving. Explain the steps involved.</li>
          <li>Q3. Write a program to find the factorial of a number.</li>
        </ol>
        <h3 className="mt-2 text-[13px] font-black">Get AI Guidance</h3>
        {["What is the question asking?", "Key concepts", "Suggested answer structure", "Example explanation"].map((item) => (
          <div key={item} className="mt-1 flex items-center justify-between rounded-md border border-blue-100 bg-blue-50 px-2 py-1 text-[11px] font-bold">
            <span>{item}</span>
            <span>+</span>
          </div>
        ))}
      </SmallCard>
    </>
  )
}

function PyqsPage() {
  const years = ["2024", "2023", "2022", "2021", "2020"]
  return (
    <>
      <PageTitle number="8" title="PYQs Page" subtitle="MCS-011 Previous Year Questions" />
      <div className="mb-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <SelectBox>All Years</SelectBox>
        <SelectBox>All Sessions</SelectBox>
        <div className="grid gap-1">
          <button className="rounded-md bg-blue-600 px-4 py-2 text-[11px] font-bold text-white shadow-sm">PYQ Analysis</button>
          <button className="rounded-md bg-blue-600 px-4 py-2 text-[11px] font-bold text-white shadow-sm">High Priority Topics</button>
        </div>
      </div>
      <div className="grid gap-2 md:grid-cols-[1fr_230px]">
        <SmallCard>
          <div className="grid gap-1">
            {years.map((year) => (
              <div key={year} className="grid grid-cols-[44px_1fr_40px_36px] items-center gap-2 text-[11px] font-bold">
                <span>{year}</span>
                <Link href="/mock-test" className="underline">MCS-011 (June {year})</Link>
                <span>View</span>
                <span>PDF</span>
              </div>
            ))}
          </div>
        </SmallCard>
        <SmallCard>
          <h2 className="mb-2 flex items-center gap-1 text-[13px] font-black">
            <BarChart3 className="h-4 w-4" />
            AI Analysis
          </h2>
          {["Frequently asked topics", "Topic-wise frequency", "Question patterns", "Marks distribution", "Recent trends"].map((item) => (
            <p key={item} className="mb-1 text-[11px] font-semibold">• {item}</p>
          ))}
        </SmallCard>
      </div>
    </>
  )
}

function McqsPage() {
  return (
    <>
      <PageTitle number="9" title="MCQs & Mock Test" subtitle="MCS-011 MCQs" />
      <Tabs items={["Unit Quiz", "Full Test", "Mock Test", "Weak Topics"]} />
      <SmallCard>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[15px] font-black">Question 1 of 10</h2>
          <span className="inline-flex items-center gap-1 text-[12px] font-bold">
            <Clock3 className="h-4 w-4" />
            00:15:00
          </span>
        </div>
        <p className="mb-2 text-[12px] font-semibold">Which of the following is an input device?</p>
        {["A. Monitor", "B. Keyboard", "C. Printer", "D. Speaker"].map((answer, index) => (
          <label key={answer} className="mb-1 flex items-center gap-2 text-[12px] font-semibold">
            <span className={`h-4 w-4 rounded-full border ${index === 1 ? "border-blue-600 bg-blue-600 ring-2 ring-blue-100" : "border-blue-500"}`} />
            {answer}
          </label>
        ))}
        <div className="mt-3 flex justify-end">
          <button className="rounded-md bg-blue-600 px-8 py-2.5 text-[12px] font-bold text-white shadow-sm">Next Question</button>
        </div>
      </SmallCard>
    </>
  )
}

function FlashcardsPage() {
  return (
    <>
      <PageTitle number="10" title="Flashcards Page" subtitle="MCS-011 Flashcards" />
      <div className="grid grid-cols-[28px_1fr_28px] items-center gap-2">
        <ChevronLeft className="h-6 w-6" />
        <SmallCard className="flex min-h-40 flex-col items-center justify-center text-center shadow-md">
          <p className="text-[14px] font-black">What is an array in C?</p>
          <Eye className="mt-5 h-6 w-6 rounded-full bg-blue-50 p-1 text-blue-500" />
          <p className="mt-2 text-[11px] font-semibold text-blue-500">Tap to reveal answer</p>
        </SmallCard>
        <ChevronRight className="h-6 w-6" />
      </div>
      <p className="my-2 text-center text-[12px] font-black">1 / 20</p>
      <div className="grid grid-cols-2 gap-2">
        <button className="rounded-md border border-blue-100 bg-white px-3 py-2 text-[12px] font-bold shadow-sm">Review Mode</button>
        <button className="rounded-md border border-blue-100 bg-white px-3 py-2 text-[12px] font-bold shadow-sm">Shuffle</button>
      </div>
    </>
  )
}

function VideoLessonsPage() {
  return (
    <>
      <PageTitle number="11" title="Video Lessons" subtitle="MCS-011 Video Lessons" />
      <Tabs items={["All Videos", "Unit-wise", "Short Revision"]} />
      <div className="overflow-hidden rounded-md border border-blue-950 bg-slate-950 shadow-sm">
        <div className="relative flex aspect-video items-center justify-center bg-[linear-gradient(135deg,#0f172a,#334155)] text-white">
          <div className="absolute left-6 top-4">
            <p className="text-[15px] font-black">Introduction to Computers</p>
            <p className="text-[12px] font-semibold">Unit 1 - Complete Explanation</p>
          </div>
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/80">
            <Play className="ml-1 h-7 w-7 fill-white" />
          </span>
        </div>
        <div className="flex items-center justify-between bg-black px-3 py-1.5 text-[11px] font-bold text-white">
          <span>▶ 0:00 / 12:45</span>
          <span>⚙ ⛶</span>
        </div>
      </div>
      <div className="mt-2 flex justify-end">
        <button className="rounded-md bg-blue-600 px-5 py-2 text-[12px] font-bold text-white">Next Video</button>
      </div>
    </>
  )
}

function AudioLessonsPage() {
  const rows = [
    ["Unit 1 - Introduction to Computers", "12:30"],
    ["Unit 2 - Problem Solving", "15:20"],
    ["Unit 3 - Algorithms", "14:10"],
    ["Unit 4 - C Programming Basics", "16:45"],
    ["Unit 5 - Control Structures", "18:00"],
  ]
  return (
    <>
      <PageTitle number="12" title="Audio Lessons" subtitle="MCS-011 Audio Lessons" />
      <SmallCard>
        {rows.map(([title, time]) => (
          <div key={title} className="mb-2 flex items-center gap-2 text-[12px] font-bold">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
              <Play className="ml-0.5 h-3 w-3 fill-white" />
            </span>
            <span className="flex-1">{title}</span>
            <span>{time}</span>
          </div>
        ))}
        <div className="mt-2 flex items-center gap-2">
          <Play className="h-4 w-4" />
          <div className="h-1.5 flex-1 rounded-full bg-blue-100">
            <div className="h-1.5 w-2/3 rounded-full bg-blue-600" />
          </div>
          <button className="rounded-md border border-blue-100 px-3 py-1 text-[11px] font-black">1x</button>
        </div>
        <div className="mt-1 flex justify-between px-5 text-[10px] font-bold">
          <span>0:00</span>
          <span>12:30</span>
        </div>
      </SmallCard>
    </>
  )
}

function AiTutorPage() {
  return (
    <>
      <PageTitle number="13" title="AI Tutor Page" subtitle="Ask MCS-011 AI" />
      <SmallCard>
        <div className="mb-2 flex items-center gap-2 rounded-md bg-blue-50 p-2">
          <div className="h-9 w-9 rounded-full bg-slate-200" />
          <p className="text-[11px] font-semibold">
            Hello! I&apos;m your MCS-011 AI Tutor. Ask me anything about this course.
          </p>
        </div>
        <h2 className="text-[12px] font-black">Example prompts:</h2>
        {["Explain pointers in simple words", "Give important questions for Unit 5", "Explain this in Hindi", "Summarize Unit 1"].map((item) => (
          <button key={item} className="mb-1 mr-1 rounded-full border border-blue-100 bg-blue-50 px-2 py-1 text-[11px] font-bold">
            {item}
          </button>
        ))}
        <div className="mt-2 flex items-center gap-2 rounded-md border border-blue-100 bg-white p-1">
          <span className="flex-1 px-2 text-[11px] font-semibold text-blue-400">Type your question here...</span>
          <button className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
            <Send className="h-4 w-4" />
          </button>
        </div>
      </SmallCard>
    </>
  )
}

function StudyPlannerPage() {
  return (
    <>
      <PageTitle number="14" title="Study Planner" subtitle="AI Study Planner" />
      <SmallCard>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-[11px] font-black">
            Select Course
            <SelectBox>MCS-011</SelectBox>
          </label>
          <label className="text-[11px] font-black">
            Exam Date
            <button className="flex h-9 w-full items-center justify-between rounded-md border border-blue-100 bg-white px-3 text-[11px] font-bold">15 Dec 2025 <CalendarDays className="h-4 w-4" /></button>
          </label>
          <label className="text-[11px] font-black">
            Study Hours per Day
            <SelectBox>2 hours</SelectBox>
          </label>
          <label className="text-[11px] font-black">
            Current Level
            <SelectBox>Beginner</SelectBox>
          </label>
        </div>
        <button className="mt-2 w-full rounded-md bg-blue-600 px-3 py-2 text-[12px] font-bold text-white">Generate Plan</button>
        <h2 className="mt-2 text-[13px] font-black">Your 30-Day Study Plan</h2>
        {["Basics & Unit 1-2", "Unit 3-4", "Unit 5-6"].map((item, index) => (
          <div key={item} className="mt-1 flex justify-between rounded-md border border-blue-100 bg-blue-50 px-2 py-1 text-[12px] font-bold">
            <span>Week {index + 1}</span>
            <span>{item}</span>
            <ChevronDown className="h-4 w-4" />
          </div>
        ))}
      </SmallCard>
    </>
  )
}

function StudentDashboardPage() {
  return (
    <>
      <PageTitle number="15" title="Student Dashboard" />
      <div className="mb-2 flex items-center gap-2">
        <div className="h-9 w-9 rounded-full bg-amber-200" />
        <p className="rounded-md bg-white px-3 py-2 text-[11px] font-bold shadow-sm">Welcome, Student!</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <SmallCard>
          <h2 className="text-[13px] font-black">My Progress</h2>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[12px] font-black">MCS-011</span>
            <span className="text-[13px] font-black">62%</span>
          </div>
          <div className="mb-2 h-3 rounded-full bg-blue-100">
            <div className="h-3 w-[62%] rounded-full bg-green-500" />
          </div>
          {[
            ["Unit 1", "100%"],
            ["Unit 2", "70%"],
            ["Unit 3", "40%"],
            ["Unit 4", "0%"],
          ].map(([unit, value]) => (
            <div key={unit} className="flex items-center justify-between text-[12px] font-bold">
              <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-green-500" />{unit}</span>
              <span>{value}</span>
            </div>
          ))}
        </SmallCard>
        <SmallCard>
          <h2 className="mb-2 text-[13px] font-black">Today&apos;s Tasks</h2>
          {["Read Unit 3 notes", "Attempt 10 MCQs", "Revise PYQs", "Watch Unit 3 video"].map((task, index) => (
            <div key={task} className="mb-2 flex items-center gap-2 text-[12px] font-bold">
              <span className={`flex h-5 w-5 items-center justify-center rounded border ${index === 0 ? "border-green-500 bg-green-500 text-white" : "border-green-500"}`}>
                {index === 0 ? <Check className="h-3.5 w-3.5" /> : null}
              </span>
              {task}
            </div>
          ))}
        </SmallCard>
      </div>
    </>
  )
}

function BlogArticlesPage() {
  const posts = [
    ["How to Write IGNOU Assignments Step by Step Guide", "12 Jan 2025"],
    ["IGNOU Exam Preparation Tips", "10 Jan 2025"],
    ["IGNOU Result Update 2024", "5 Jan 2025"],
    ["How to Make a Study Plan for IGNOU", "28 Dec 2024"],
  ]
  return (
    <>
      <div className="mb-2 flex items-start justify-between gap-2">
        <PageTitle number="16" title="Blog / Articles" subtitle="Latest Articles" />
        <Link href="/blog" className="mt-7 whitespace-nowrap text-[11px] font-black">View All</Link>
      </div>
      <SmallCard>
        {posts.map(([title, date], index) => (
          <Link key={title} href="/blog" className="mb-2 grid grid-cols-[64px_1fr] gap-2 last:mb-0">
            <div className={`h-12 rounded-md ${index % 2 ? "bg-blue-100" : "bg-amber-100"}`} />
            <div>
              <p className="text-[12px] font-black leading-4">{title}</p>
              <p className="text-[11px] font-semibold text-blue-500">{date}</p>
            </div>
          </Link>
        ))}
      </SmallCard>
    </>
  )
}

export function StudyFlowPage({ kind }: { kind: PageKind }) {
  const pages: Record<PageKind, ReactNode> = {
    programme: <ProgrammePage />,
    "course-list": <CourseListPage />,
    "course-dashboard": <CourseDashboardPage />,
    unit: <UnitPage />,
    notes: <NotesPage />,
    assignment: <AssignmentPage />,
    pyqs: <PyqsPage />,
    mcqs: <McqsPage />,
    flashcards: <FlashcardsPage />,
    "video-lessons": <VideoLessonsPage />,
    "audio-lessons": <AudioLessonsPage />,
    "ai-tutor": <AiTutorPage />,
    "study-planner": <StudyPlannerPage />,
    "student-dashboard": <StudentDashboardPage />,
    "blog-articles": <BlogArticlesPage />,
  }

  return <Shell kind={kind}>{pages[kind]}</Shell>
}
