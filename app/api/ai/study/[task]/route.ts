import { NextResponse } from "next/server"
import { z } from "zod"

import { parseAIStudyTask, runAIStudyTask } from "@/lib/ai-study"

export const runtime = "nodejs"

const requestSchema = z.object({
  program: z.string().optional(),
  semester: z.string().optional(),
  courseCode: z.string().optional(),
  courseName: z.string().optional(),
  topic: z.string().optional(),
  question: z.string().optional(),
  content: z.string().optional(),
  paperText: z.string().optional(),
  pdfText: z.string().optional(),
  language: z.string().optional(),
  tone: z.string().optional(),
  count: z.coerce.number().int().min(1).max(100).optional(),
  wordLimit: z.coerce.number().int().min(100).max(5000).optional(),
  examDate: z.string().optional(),
  studyHoursPerDay: z.coerce.number().min(0.5).max(16).optional(),
})

type RouteContext = {
  params: Promise<{
    task: string
  }>
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { task: taskParam } = await context.params
    const task = parseAIStudyTask(taskParam)

    if (!task) {
      return NextResponse.json(
        {
          error: `Unknown AI study task: ${taskParam}`,
          supportedTasks: [
            "notes",
            "paper-solve",
            "pdf-brief",
            "explain",
            "mcq",
            "flashcards",
            "study-plan",
            "important-questions",
            "translate",
          ],
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    const input = requestSchema.parse(body)

    const hasPrompt =
      input.topic ||
      input.question ||
      input.content ||
      input.paperText ||
      input.pdfText ||
      input.courseCode ||
      input.courseName

    if (!hasPrompt) {
      return NextResponse.json(
        {
          error: "Add at least one of topic, question, content, paperText, pdfText, courseCode, or courseName.",
        },
        { status: 400 }
      )
    }

    const result = await runAIStudyTask(task, input)
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Invalid request body",
          details: error.flatten(),
        },
        { status: 400 }
      )
    }

    console.error("AI study task failed:", error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "AI study task failed",
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    service: "IGNOU AI Study API",
    usage: {
      method: "POST",
      path: "/api/ai/study/:task",
      exampleTaskPaths: [
        "/api/ai/study/notes",
        "/api/ai/study/paper-solve",
        "/api/ai/study/pdf-brief",
        "/api/ai/study/explain",
        "/api/ai/study/mcq",
        "/api/ai/study/flashcards",
        "/api/ai/study/study-plan",
        "/api/ai/study/important-questions",
        "/api/ai/study/translate",
      ],
      body: {
        program: "BCA",
        courseCode: "MCS-011",
        topic: "Operating system functions",
        language: "English",
        tone: "exam-focused",
      },
    },
  })
}
