import type { LucideIcon } from "lucide-react"
import {
  BookOpen,
  BrainCircuit,
  Calendar,
  ClipboardList,
  Download,
  FileQuestion,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  ListChecks,
  Map,
  NotebookPen,
  PenTool,
  Sparkles,
  Ticket,
  Trophy,
  Video,
  Zap,
} from "lucide-react"
import { previousPapersPath } from "@/lib/previous-paper-routes"

export type SectionStatus = "live" | "beta" | "coming-soon"

export type ResourceItem = {
  id: string
  title: string
  description: string
  href: string
  icon: LucideIcon
  badge?: string
  status: SectionStatus
  features?: string[]
}

export type ResourceCategory = {
  id: string
  title: string
  description: string
  icon: LucideIcon
  href: string
  items: ResourceItem[]
}

export const MAIN_RESOURCE_CATEGORIES: ResourceCategory[] = [
  {
    id: "papers",
    title: "Previous Year Question Papers",
    description: "Every year, every session — organised by programme, course, and year.",
    icon: Calendar,
    href: previousPapersPath,
    items: [
      {
        id: "papers-browse",
        title: "Browse All Papers",
        description: "Search and download IGNOU previous year question papers.",
        href: previousPapersPath,
        icon: FileText,
        badge: "Live",
        status: "live",
        features: ["Programme-wise", "Course-wise", "Year & session filters", "PDF viewer"],
      },
    ],
  },
  {
    id: "assignments",
    title: "Solved Assignments",
    description: "Free and premium solved assignments in typed and handwritten formats.",
    icon: PenTool,
    href: "/assignments",
    items: [
      {
        id: "assignments-all",
        title: "All Assignments",
        description: "Browse solved assignments by programme and semester.",
        href: "/assignments",
        icon: ClipboardList,
        badge: "Popular",
        status: "live",
      },
      {
        id: "assignments-free",
        title: "Free Assignments",
        description: "Download free solved assignment samples.",
        href: "/resources?access=free&type=assignment",
        icon: Download,
        status: "live",
      },
      {
        id: "assignments-premium",
        title: "Premium Assignments",
        description: "Expert-written assignments with guaranteed quality.",
        href: "/resources?type=assignment&access=paid",
        icon: Zap,
        badge: "Premium",
        status: "live",
      },
      {
        id: "assignments-handwritten",
        title: "Handwritten Assignments",
        description: "Handwritten format solved assignments for submission reference.",
        href: "/assignments/formats/handwritten",
        icon: PenTool,
        status: "beta",
        features: ["Scan-quality PDFs", "Submission-ready layout"],
      },
      {
        id: "assignments-typed",
        title: "Typed Assignments",
        description: "Clean typed assignments you can print or edit.",
        href: "/assignments/formats/typed",
        icon: FileText,
        status: "beta",
      },
    ],
  },
  {
    id: "notes",
    title: "Study Notes",
    description: "Chapter-wise notes, revision sheets, mind maps, and formula sheets.",
    icon: BookOpen,
    href: "/notes",
    items: [
      {
        id: "notes-all",
        title: "All Study Notes",
        description: "Programme and semester-wise study notes.",
        href: "/notes",
        icon: NotebookPen,
        badge: "Live",
        status: "live",
      },
      {
        id: "notes-chapter",
        title: "Chapter-wise Notes",
        description: "Notes organised by course and chapter.",
        href: "/notes/chapter-wise",
        icon: Layers,
        status: "beta",
      },
      {
        id: "notes-revision",
        title: "One-Page Revision Sheets",
        description: "Quick revision before exams.",
        href: "/notes/revision-sheets",
        icon: FileText,
        status: "beta",
      },
      {
        id: "notes-mindmaps",
        title: "Mind Maps",
        description: "Visual topic maps for faster recall.",
        href: "/notes/mind-maps",
        icon: Map,
        status: "coming-soon",
      },
      {
        id: "notes-formulas",
        title: "Important Formulas",
        description: "Formula sheets for maths, stats, and science courses.",
        href: "/notes/formulas",
        icon: Sparkles,
        status: "beta",
      },
    ],
  },
  {
    id: "important-questions",
    title: "Important Questions",
    description: "Repeated questions, last-minute revision, and guess papers.",
    icon: FileQuestion,
    href: "/important-questions",
    items: [
      {
        id: "iq-repeated",
        title: "Frequently Repeated Questions",
        description: "Questions that appear often in IGNOU exams.",
        href: "/important-questions#repeated",
        icon: ListChecks,
        status: "beta",
      },
      {
        id: "iq-revision",
        title: "Last-Minute Revision PDFs",
        description: "Compact revision packs before term-end exams.",
        href: "/important-questions#revision",
        icon: FileText,
        status: "beta",
      },
      {
        id: "iq-guess",
        title: "Guess Papers",
        description: "Exam predictions — clearly labelled, not guaranteed.",
        href: "/important-questions#guess",
        icon: Sparkles,
        badge: "Prediction",
        status: "beta",
      },
    ],
  },
  {
    id: "exam",
    title: "Exam Resources",
    description: "Date sheets, hall tickets, grade cards, results, and assignment status.",
    icon: Trophy,
    href: "/exam-resources",
    items: [
      {
        id: "exam-grade-card",
        title: "Grade Card",
        description: "Check your IGNOU grade card by enrollment number.",
        href: "/gradecard",
        icon: Trophy,
        badge: "Live",
        status: "live",
      },
      {
        id: "exam-results",
        title: "Results",
        description: "Term-end exam result updates and links.",
        href: "/results",
        icon: GraduationCap,
        status: "beta",
      },
      {
        id: "exam-datesheet",
        title: "Date Sheet",
        description: "Exam schedules and session-wise date sheets.",
        href: "/datesheet",
        icon: Calendar,
        status: "beta",
      },
      {
        id: "exam-hall-ticket",
        title: "Hall Ticket",
        description: "Hall ticket download guides and updates.",
        href: "/hall-ticket",
        icon: Ticket,
        status: "beta",
      },
      {
        id: "exam-assignment-status",
        title: "Assignment Status",
        description: "Check whether IGNOU received your assignments.",
        href: "/assignment-status",
        icon: ClipboardList,
        badge: "Live",
        status: "live",
      },
    ],
  },
  {
    id: "videos",
    title: "Video Resources",
    description: "YouTube explanations embedded with related notes.",
    icon: Video,
    href: "/videos",
    items: [
      {
        id: "videos-all",
        title: "Video Library",
        description: "Topic explanations linked to courses and notes.",
        href: "/videos",
        icon: Video,
        status: "coming-soon",
      },
    ],
  },
  {
    id: "practice",
    title: "Practice Material",
    description: "MCQs, mock tests, and flashcards for exam prep.",
    icon: ListChecks,
    href: "/practice",
    items: [
      {
        id: "practice-mcqs",
        title: "MCQ Quizzes",
        description: "Practice multiple-choice questions by course.",
        href: "/practice/mcqs",
        icon: FileQuestion,
        badge: "AI",
        status: "beta",
      },
      {
        id: "practice-mock",
        title: "Mock Tests",
        description: "Timed practice tests based on past paper patterns.",
        href: "/practice/mock-tests",
        icon: ListChecks,
        status: "beta",
      },
      {
        id: "practice-flashcards",
        title: "Flashcards",
        description: "Quick revision cards for definitions and key points.",
        href: "/practice/flashcards",
        icon: Layers,
        badge: "AI",
        status: "beta",
      },
    ],
  },
  {
    id: "ai",
    title: "AI Study Tools",
    description: "Doubt solver, notes summarizer, quiz generator, and more.",
    icon: BrainCircuit,
    href: "/ai-study-assistant",
    items: [
      {
        id: "ai-assistant",
        title: "AI Study Assistant",
        description: "Ask doubts, generate notes, MCQs, and exam answers.",
        href: "/ai-study-assistant",
        icon: BrainCircuit,
        badge: "New",
        status: "live",
      },
      {
        id: "ai-doubt",
        title: "AI Doubt Solver",
        description: "Get exam-ready answers with source references.",
        href: "/ai-study-assistant?mode=doubt",
        icon: HelpCircle,
        status: "live",
      },
      {
        id: "ai-summarizer",
        title: "Notes Summarizer",
        description: "Summarise long topics into revision-friendly notes.",
        href: "/ai-study-assistant?mode=summary",
        icon: NotebookPen,
        status: "live",
      },
      {
        id: "ai-quiz",
        title: "Quiz Generator",
        description: "Generate MCQs from any topic or pasted text.",
        href: "/ai-study-assistant?mode=mcq",
        icon: FileQuestion,
        status: "live",
      },
    ],
  },
]

export const QUICK_ACCESS_LINKS: ResourceItem[] = [
  {
    id: "admissions",
    title: "Admissions",
    description: "IGNOU admission guides and important dates.",
    href: "/admissions",
    icon: GraduationCap,
    status: "beta",
  },
  {
    id: "academics",
    title: "Academics",
    description: "Programmes, courses, and academic calendar.",
    href: "/academics",
    icon: BookOpen,
    status: "beta",
  },
  {
    id: "downloads",
    title: "Downloads",
    description: "Prospectus, forms, and official resource links.",
    href: "/downloads",
    icon: Download,
    status: "beta",
  },
  {
    id: "support",
    title: "Support",
    description: "Help center, contact, and student support.",
    href: "/support",
    icon: HelpCircle,
    status: "live",
  },
  {
    id: "synopsis",
    title: "Synopsis Help",
    description: "Project synopsis and dissertation guidance.",
    href: "/synopsis",
    icon: FileText,
    status: "beta",
  },
  {
    id: "study-materials",
    title: "Study Materials",
    description: "Books, PDFs, and reference materials.",
    href: "/study-materials",
    icon: BookOpen,
    status: "live",
  },
]

export function getCategoryById(id: string): ResourceCategory | undefined {
  return MAIN_RESOURCE_CATEGORIES.find((c) => c.id === id)
}

export function getResourceByHref(href: string): ResourceItem | undefined {
  for (const category of MAIN_RESOURCE_CATEGORIES) {
    const item = category.items.find((i) => i.href === href || href.startsWith(i.href.split("?")[0]))
    if (item) return item
  }
  return QUICK_ACCESS_LINKS.find((i) => i.href === href)
}

export const ALL_SITEMAP_ROUTES = [
  previousPapersPath,
  "/assignments",
  "/assignments/formats/handwritten",
  "/assignments/formats/typed",
  "/notes",
  "/notes/chapter-wise",
  "/notes/revision-sheets",
  "/notes/mind-maps",
  "/notes/formulas",
  "/important-questions",
  "/exam-resources",
  "/gradecard",
  "/results",
  "/datesheet",
  "/hall-ticket",
  "/assignment-status",
  "/videos",
  "/practice",
  "/practice/mcqs",
  "/practice/mock-tests",
  "/practice/flashcards",
  "/ai-study-assistant",
  "/admissions",
  "/academics",
  "/downloads",
  "/support",
  "/synopsis",
  "/study-materials",
  "/study-groups",
  "/examupdates",
  "/resources",
  "/browse",
]
