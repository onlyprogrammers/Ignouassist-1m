import { NextResponse } from 'next/server'
import {
  generateAssignmentContent,
  generateStudyNotes,
  generateBlogPost,
  analyzePaperForInsights,
  generateNaturalLanguageSearch,
} from '@/lib/ai'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, params } = body

    if (!type || !params) {
      return NextResponse.json(
        { error: 'Missing type or params' },
        { status: 400 }
      )
    }

    let result: any

    switch (type) {
      case 'assignment':
        result = await generateAssignmentContent(
          params.courseCode,
          params.courseName,
          params.difficulty || 'intermediate'
        )
        break

      case 'notes':
        result = await generateStudyNotes(
          params.courseCode,
          params.courseName,
          params.difficulty || 'exam-focused'
        )
        break

      case 'blog':
        result = await generateBlogPost(
          params.topic,
          params.keywords || []
        )
        break

      case 'paper-analysis':
        result = await analyzePaperForInsights(
          params.paperContent,
          params.courseCode
        )
        break

      case 'search':
        result = await generateNaturalLanguageSearch(params.query)
        break

      default:
        return NextResponse.json(
          { error: `Unknown generation type: ${type}` },
          { status: 400 }
        )
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('AI generation error:', error)
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'AI generation failed',
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    service: 'AI Content Generation Engine',
    endpoints: {
      POST: '/api/ai/generate',
      types: [
        'assignment',
        'notes',
        'blog',
        'paper-analysis',
        'search',
      ],
    },
  })
}
