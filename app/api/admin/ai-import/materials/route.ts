import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'
import { createMaterialListing } from '@/lib/materials'
import { getAIClient } from '@/lib/ai'
import { getS3StorageConfig, uploadBufferToS3, uploadPdfThumbnail } from '@/lib/s3-storage'
import { uploadToImgbb } from '@/lib/imgbb'

export const runtime = 'nodejs'
export const maxDuration = 60

const MAX_REMOTE_PDF_BYTES = 80 * 1024 * 1024

function isAdmin(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return session?.role === 'admin' || session?.email === demoEmail
}

function normalizeMaterialType(value: unknown) {
  const materialType = String(value || 'notes').trim()
  if (materialType === 'note') return 'notes'
  if (materialType === 'question_paper') return 'paper'
  return materialType
}

function isPdfUrl(value: string) {
  try {
    const url = new URL(value)
    return /\.pdf$/i.test(url.pathname) || /(^|[?&])[^=]*=.+\.pdf($|[&#])/i.test(url.search)
  } catch {
    return /\.pdf($|[?#])/i.test(value)
  }
}

function safeFilePart(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'ignou-material'
}

function detectCourseCode(value: string) {
  return value.toUpperCase().match(/[A-Z]{2,5}[-\s]?\d{2,4}/)?.[0]?.replace(/\s+/g, '-') || ''
}

function parseJsonObject(value: string) {
  try {
    const match = value.match(/\{[\s\S]*\}/)
    return match ? JSON.parse(match[0]) as Record<string, unknown> : null
  } catch {
    return null
  }
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 20000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; IGNOUStudyGuideBot/1.0; +https://ignoustudyguide.com)',
        accept: 'application/pdf,*/*',
        ...(init.headers || {}),
      },
    })
  } finally {
    clearTimeout(timer)
  }
}

async function downloadPdf(url: string) {
  const response = await fetchWithTimeout(url, {}, 30000)
  if (!response.ok) {
    throw new Error(`PDF download failed with status ${response.status}.`)
  }

  const contentLength = Number(response.headers.get('content-length') || 0)
  if (contentLength > MAX_REMOTE_PDF_BYTES) {
    throw new Error('PDF is too large. Maximum size is 80MB.')
  }

  const contentType = response.headers.get('content-type') || ''
  if (contentType && !/application\/pdf|octet-stream/i.test(contentType) && !isPdfUrl(url)) {
    throw new Error('Source did not return a PDF file.')
  }

  const buffer = Buffer.from(await response.arrayBuffer())
  if (buffer.length > MAX_REMOTE_PDF_BYTES) {
    throw new Error('PDF is too large. Maximum size is 80MB.')
  }

  if (!buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
    throw new Error('Downloaded file is not a valid PDF.')
  }

  return buffer
}

async function extractPdfText(pdfBuffer: Buffer, maxPages = 4) {
  try {
    const pdfjsLib: any = await (new Function('specifier', 'return import(specifier)'))('pdfjs-dist/build/pdf.mjs')
    pdfjsLib.GlobalWorkerOptions.workerSrc = ''
    const doc = await pdfjsLib.getDocument({
      data: new Uint8Array(pdfBuffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      useSystemFonts: true,
      disableFontFace: true,
    }).promise

    const pages = Math.min(doc.numPages || 0, maxPages)
    const chunks: string[] = []
    for (let pageNo = 1; pageNo <= pages; pageNo += 1) {
      const page = await doc.getPage(pageNo)
      const content = await page.getTextContent()
      chunks.push(
        content.items
          .map((item: any) => String(item.str || '').trim())
          .filter(Boolean)
          .join(' ')
      )
    }

    return {
      pageCount: doc.numPages || 0,
      text: chunks.join('\n').replace(/\s+/g, ' ').trim().slice(0, 12000),
    }
  } catch (error) {
    console.warn('PDF text extraction failed:', error)
    return { pageCount: 0, text: '' }
  }
}

async function analyzePdfMetadata(input: {
  title: string
  description: string
  programme: string
  courseCode: string
  subject: string
  materialType: string
  text: string
}) {
  const heuristic = {
    title: input.title,
    description: input.description,
    programme: input.programme,
    courseCode: input.courseCode || detectCourseCode(`${input.title} ${input.text}`),
    subject: input.subject,
    materialType: input.materialType,
    keywords: ['IGNOU', input.programme, input.courseCode, input.subject].filter(Boolean),
  }

  if (!process.env.AI_API_KEY || !input.text) return heuristic

  try {
    const client = getAIClient()
    const response = await client.generate(
      `Analyze this IGNOU PDF text and return only valid JSON with keys: title, description, programme, courseCode, subject, materialType, keywords.
Use only the supplied text and filename. materialType must be one of assignment, notes, pdf, book, paper, course, other.

Filename/title: ${input.title}
Existing programme: ${input.programme}
Existing course code: ${input.courseCode}
Existing subject: ${input.subject}
Current material type: ${input.materialType}

PDF text:
${input.text.slice(0, 9000)}`,
      {
        temperature: 0.1,
        maxTokens: 700,
        systemPrompt: 'You extract conservative metadata from IGNOU PDFs. Do not invent official facts.',
      }
    )
    const parsed = parseJsonObject(response.content)
    if (!parsed) return heuristic

    return {
      title: String(parsed.title || heuristic.title).trim(),
      description: String(parsed.description || heuristic.description).trim(),
      programme: String(parsed.programme || heuristic.programme).trim(),
      courseCode: String(parsed.courseCode || heuristic.courseCode).trim().toUpperCase(),
      subject: String(parsed.subject || heuristic.subject).trim(),
      materialType: normalizeMaterialType(parsed.materialType || heuristic.materialType),
      keywords: Array.isArray(parsed.keywords)
        ? parsed.keywords.map((tag) => String(tag || '').trim()).filter(Boolean).slice(0, 12)
        : heuristic.keywords,
    }
  } catch (error) {
    console.warn('AI PDF metadata analysis failed:', error)
    return heuristic
  }
}

async function approveListing(id: string) {
  await queryOptional(
    `update marketplace_materials set status = 'approved', updated_at = now() where id = $1`,
    [id]
  )
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const title = String(body.title || '').trim()
    const fileUrl = String(body.fileUrl || '').trim()
    const materialType = normalizeMaterialType(body.materialType)
    const priceRupees = Number(body.price || 0)
    const pricePaise = Math.max(0, Math.round(priceRupees * 100))

    if (!title || !fileUrl) {
      return NextResponse.json({ error: 'Title and file URL are required' }, { status: 400 })
    }

    if (!isPdfUrl(fileUrl)) {
      return NextResponse.json({ error: 'AI import accepts direct PDF files only.' }, { status: 400 })
    }

    const rawTags = body.tags
    const tags = Array.isArray(rawTags)
      ? rawTags.map((tag: unknown) => String(tag || '').trim()).filter(Boolean)
      : String(rawTags || '').split(',').map((tag) => tag.trim()).filter(Boolean)

    const config = getS3StorageConfig()
    if (!config) {
      return NextResponse.json({ error: 'File storage is not configured. Set MATERIALS_S3_BUCKET and AWS credentials before importing PDFs.' }, { status: 503 })
    }

    const pdfBuffer = await downloadPdf(fileUrl)
    const sha256 = crypto.createHash('sha256').update(pdfBuffer).digest('hex')
    const extracted = await extractPdfText(pdfBuffer)
    const analyzed = await analyzePdfMetadata({
      title,
      description: String(body.description || '').trim(),
      programme: String(body.programme || '').trim(),
      courseCode: String(body.courseCode || '').trim().toUpperCase(),
      subject: String(body.subject || '').trim(),
      materialType,
      text: extracted.text,
    })
    const storageKey = `materials/ai-import/${sha256.slice(0, 16)}-${safeFilePart(analyzed.courseCode || analyzed.title)}.pdf`
    const storedFileUrl = await uploadBufferToS3(config, storageKey, pdfBuffer, 'application/pdf')
    const thumbnailUrl = await uploadPdfThumbnail(pdfBuffer)
    let hostedThumbnailUrl = thumbnailUrl || String(body.previewUrl || '').trim()

    // Optionally push the thumbnail to Imgbb for public hosting and use that URL
    if (process.env.IMGBB_API_KEY && thumbnailUrl) {
      try {
        const imgbbResult = await uploadToImgbb({
          image: thumbnailUrl,
          name: `ai-import-${sha256.slice(0, 8)}`,
        })
        const imgbbData = imgbbResult?.data || imgbbResult
        const imgbbUrl = imgbbData?.url || imgbbData?.display_url || imgbbData?.image?.url || imgbbData?.image?.display_url
        if (imgbbUrl) hostedThumbnailUrl = String(imgbbUrl)
      } catch (err) {
        console.warn('Imgbb upload failed:', err)
      }
    }
    const finalTags = Array.from(new Set([...tags, ...analyzed.keywords, `sha256:${sha256}`].filter(Boolean)))

    const listing = await createMaterialListing({
      userId: 'demo-admin',
      title: analyzed.title || title,
      description: analyzed.description || String(body.description || '').trim(),
      materialType: analyzed.materialType || materialType,
      programme: analyzed.programme || String(body.programme || '').trim(),
      courseCode: analyzed.courseCode || String(body.courseCode || '').trim().toUpperCase(),
      subject: analyzed.subject || String(body.subject || '').trim(),
      semester: String(body.semester || '').trim() || undefined,
      assignmentCode: String(body.assignmentCode || '').trim(),
      session: String(body.session || '').trim(),
      examYear: String(body.examYear || '').trim(),
      examType: String(body.examType || '').trim(),
      accessType: String(body.accessType || (pricePaise > 0 ? 'paid' : 'free')).trim(),
      pricePaise,
      currency: String(body.currency || 'INR').trim().toUpperCase(),
      fileUrl: storedFileUrl,
      previewUrl: hostedThumbnailUrl,
      thumbnailUrl: hostedThumbnailUrl,
      tags: finalTags,
      sellerName: String(body.sellerName || 'Admin AI Import').trim(),
      sellerEmail: String(body.sellerEmail || '').trim(),
    })

    if (listing === 'duplicate') {
      const existing = await queryOptional<{ id: string }>(
        `select id from marketplace_materials where material_type = $1 and file_url = $2 limit 1`,
        [analyzed.materialType || materialType, storedFileUrl]
      )
      const existingId = existing?.rows[0]?.id
      if (existingId) {
        await approveListing(existingId)
        return NextResponse.json({ success: true, listing: { id: existingId }, status: 'approved', duplicate: true })
      }
      return NextResponse.json({ error: 'This PDF already exists, but the record could not be opened.' }, { status: 409 })
    }

    if (!listing) {
      return NextResponse.json({ error: 'Database is not enabled or listing could not be saved' }, { status: 503 })
    }

    await approveListing(listing.id)

    return NextResponse.json({
      success: true,
      listing,
      status: 'approved',
      fileUrl: storedFileUrl,
      thumbnailUrl,
      pageCount: extracted.pageCount,
      metadata: analyzed,
    }, { status: 201 })
  } catch (error) {
    console.error('Admin AI material import failed:', error)
    return NextResponse.json({ error: 'Admin AI material import failed' }, { status: 500 })
  }
}
