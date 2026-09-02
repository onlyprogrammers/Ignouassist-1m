import { NextRequest, NextResponse } from 'next/server'
import { getAIClient } from '@/lib/ai'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  try {
    const { fileUrl } = await req.json()
    if (!fileUrl) return NextResponse.json({ error: 'Missing fileUrl' }, { status: 400 })

    const client = getAIClient()
    const prompt = `You are given a public PDF URL from IGNOU study materials. Without fetching the PDF, infer metadata that would be appropriate to ask the user or fill in when uploading. Return a strict JSON object with these keys (use null when unknown):
{
  "material_type": one of ["paper","assignment","book","notes","pdf","course","other"],
  "programme": e.g. "BCA", "MA", or null,
  "course_code": e.g. "BCS-011" or null,
  "semester": e.g. "January–June 2024" or null,
  "title": short suggested title or null,
  "description": short suggested description or null
}

PDF URL: ${fileUrl}

Be conservative and only provide values you are confident about. Respond with JSON only.`

    const res = await client.generate(prompt, { temperature: 0.0, maxTokens: 600, systemPrompt: 'You are a metadata extractor for IGNOU study materials. Return only JSON.' })

    // try parse JSON
    let parsed = null
    try {
      const m = res.content.match(/\{[\s\S]*\}/)
      parsed = m ? JSON.parse(m[0]) : JSON.parse(res.content)
    } catch (e) {
      return NextResponse.json({ error: 'AI did not return valid JSON', raw: res.content }, { status: 502 })
    }

    return NextResponse.json({ meta: parsed })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 })
  }
}
