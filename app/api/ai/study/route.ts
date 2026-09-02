import { NextRequest, NextResponse } from 'next/server'
import { getMaterialById } from '@/lib/materials'
import { fetchPdfBuffer } from '@/lib/pdf-fetch'
import { runAIStudyTask } from '@/lib/ai-study'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const materialId: string | undefined = body.materialId
    const fileUrl: string | undefined = body.fileUrl
    const task = body.task || 'paper-solve'

    let pdfUrl = fileUrl
    let courseCode = ''
    let programme = ''

    if (materialId) {
      const mat = await getMaterialById(materialId, 'approved')
      if (!mat) return NextResponse.json({ error: 'Material not found' }, { status: 404 })
      pdfUrl = mat.file_url
      courseCode = mat.course_code || ''
      programme = mat.programme || ''
    }

    if (!pdfUrl) return NextResponse.json({ error: 'Missing file URL or materialId' }, { status: 400 })

    const fetched = await fetchPdfBuffer(pdfUrl)
    if (!fetched.ok) return NextResponse.json({ error: `Failed to fetch PDF: ${fetched.error}` }, { status: 502 })

    // Extract text using pdfjs-dist
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.js')
    const loadingTask = pdfjs.getDocument({ data: fetched.buffer })
    const pdf = await loadingTask.promise
    const maxPages = Math.min(pdf.numPages, 25)
    let fullText = ''
    for (let i = 1; i <= maxPages; i++) {
      try {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        const strs = content.items.map((it: any) => it.str || '').join(' ')
        fullText += strs + '\n\n'
      } catch (e) {
        // continue on per-page errors
      }
      // stop if we exceed a reasonable size
      if (fullText.length > 16000) break
    }

    const aiResponse = await runAIStudyTask('paper-solve', {
      paperText: fullText,
      courseCode: courseCode || undefined,
      program: programme || undefined,
    })

    return NextResponse.json({ result: aiResponse })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
