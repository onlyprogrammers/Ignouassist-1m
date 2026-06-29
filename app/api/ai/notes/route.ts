import { NextResponse } from "next/server"

import { runAIStudyTask } from "@/lib/ai-study"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const input = await request.json()
    return NextResponse.json(await runAIStudyTask("notes", input))
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Notes generation failed" },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    service: "AI Notes Generator",
    body: {
      program: "BCA",
      courseCode: "MCS-011",
      topic: "Computer memory",
      tone: "exam-focused",
      wordLimit: 900,
    },
  })
}
