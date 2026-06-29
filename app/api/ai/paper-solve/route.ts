import { NextResponse } from "next/server"

import { runAIStudyTask } from "@/lib/ai-study"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const input = await request.json()
    return NextResponse.json(await runAIStudyTask("paper-solve", input))
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Question paper solving failed" },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    service: "AI Question Paper Solver",
    body: {
      courseCode: "MCS-011",
      paperText: "Paste extracted PDF text or question paper text here",
      tone: "exam-focused",
    },
  })
}
