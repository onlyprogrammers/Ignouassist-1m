import { NextResponse } from 'next/server'
import { generateAIAnswer } from '@/lib/ai-answer'
import type { AIAnswerRequest } from '@/types/ai'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body: AIAnswerRequest = await request.json()
    const question = body.question?.trim()
    if (!question) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 })
    }

    const answer = await generateAIAnswer(
      question,
      body.courseCode,
      body.maxChunks ?? 5,
      body.sourceType
    )

    return NextResponse.json(answer)
  } catch (error) {
    console.error('AI answer generation failed:', error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'AI answer generation failed',
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    service: 'AI Answer Engine',
    endpoints: {
      POST: '/api/ai/answer',
    },
    body: {
      question: 'string',
      courseCode: 'string (optional)',
      sourceType: 'string (optional)',
      maxChunks: 'number (optional)',
    },
  })
}
