import { NextRequest, NextResponse } from 'next/server'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'
import { queryOptional } from '@/lib/db'
import { createMaterialListing } from '@/lib/materials'
import { persistMaterialThumbnail } from '@/lib/material-thumbnail'
import { fetchPdfBuffer } from '@/lib/pdf-fetch'
import { getScrapeCache, saveScrapeCache } from '@/lib/scrape-cache'

export const runtime = 'nodejs'
export const maxDuration = 60

function isAdmin(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return session?.role === 'admin' || session?.email === demoEmail
}

function normalizeCourseCode(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function detectCourseCode(value: string) {
  return value.toUpperCase().match(/[A-Z]{2,5}[-\s]?\d{2,4}/)?.[0]?.replace(/\s+/g, '-') || ''
}

function normalizeMaterialType(value: string) {
  const v = value.toLowerCase()
  if (v === 'note') return 'notes'
  if (v === 'question_paper' || v.includes('question paper') || v.includes('paper')) return 'paper'
  if (v.includes('assignment')) return 'assignment'
  if (v.includes('book')) return 'book'
  if (v.includes('guide') || v.includes('course')) return 'course'
  return 'notes'
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 15000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; IGNOUStudyGuideBot/1.0; +https://ignoustudyguide.com)',
        accept: 'application/pdf,text/html,*/*',
        ...(init.headers || {}),
      },
    })
  } finally {
    clearTimeout(timer)
  }
}

async function verifyPdfUrl(url: string): Promise<boolean> {
  try {
    const head = await fetchWithTimeout(url, { method: 'HEAD' }, 8000)
    const contentType = head.headers.get('content-type') || ''
    if (/application\/pdf/i.test(contentType)) return true
  } catch {}

  try {
    const res = await fetchWithTimeout(url, { method: 'GET', headers: { range: 'bytes=0-1023' } }, 10000)
    if (!res.ok && res.status !== 206) return false
    const buf = Buffer.from(await res.arrayBuffer())
    return buf.subarray(0, 512).includes(Buffer.from('%PDF-'))
  } catch {
    return false
  }
}

async function getPageCount(url: string): Promise<number> {
  try {
    const res = await fetchWithTimeout(url, {}, 15000)
    if (!res.ok) return 0
    const buf = Buffer.from(await res.arrayBuffer())
    const text = buf.toString('latin1')
    const matches = text.match(/\/Type\s*\/Page[^s]/g)
    return matches ? matches.length : 0
  } catch {
    return 0
  }
}

async function checkDuplicate(fileUrl: string, materialType: string): Promise<string | null> {
  const result = await queryOptional<{ id: string; title: string; status: string }>(
    `select id, title, status from marketplace_materials
     where file_url = $1 and material_type = $2 limit 1`,
    [fileUrl, materialType]
  )
  return result?.rows[0]?.id || null
}

async function approveListing(id: string) {
  await queryOptional(
    `update marketplace_materials set status = 'approved', updated_at = now() where id = $1`,
    [id]
  )
}

// ── Main handler ──────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const action = String(body.action || 'save-url').trim()

    // ── Action: scrape-programme ──────────────────────────────────────────────
    // Scrape all PDF links from an IGNOU programme page and save them to DB
    if (action === 'scrape-programme') {
      const { url: sourceUrl, programme, materialType = 'notes' } = body
      if (!sourceUrl || !programme) {
        return NextResponse.json({ error: 'url and programme are required' }, { status: 400 })
      }

      const cacheKey = `scrape-programme:${programme}:${sourceUrl}`.toLowerCase()
      const cached = await getScrapeCache<{ saved: number; skipped: number; items: string[] }>('assignments', cacheKey)
      if (cached) {
        return NextResponse.json({ ...cached, cached: true })
      }

      const res = await fetchWithTimeout(sourceUrl, {}, 15000)
      if (!res.ok) {
        return NextResponse.json({ error: `Failed to fetch source page (${res.status})` }, { status: 502 })
      }

      const html = await res.text()
      const cheerio = await import('cheerio')
      const $ = cheerio.load(html)

      const pdfLinks: { url: string; title: string }[] = []
      $('a[href]').each((_, el) => {
        const href = $(el).attr('href') || ''
        if (!/\.pdf($|\?)/i.test(href)) return
        let fullUrl = href
        try { fullUrl = new URL(href, sourceUrl).toString() } catch {}
        const title = ($(el).text().trim() || $(el).attr('title') || '').replace(/\s+/g, ' ').trim()
        pdfLinks.push({ url: fullUrl, title: title || 'IGNOU Material' })
      })

      let saved = 0
      let skipped = 0
      const savedItems: string[] = []

      for (const link of pdfLinks.slice(0, 50)) {
        const courseCode = normalizeCourseCode(detectCourseCode(`${link.title} ${link.url}`))
        const type = normalizeMaterialType(materialType)

        const existing = await checkDuplicate(link.url, type)
        if (existing) { skipped++; continue }

        const listing = await createMaterialListing({
          title: link.title || `${programme} ${courseCode || 'Material'}`,
          materialType: type,
          programme,
          courseCode,
          fileUrl: link.url,
          accessType: 'free',
          pricePaise: 0,
          sellerName: 'Admin Scraper',
          tags: ['ignou', 'scraped', programme.toLowerCase(), courseCode.toLowerCase()].filter(Boolean),
        })

        if (listing && listing !== 'duplicate') {
          await approveListing(listing.id)
          saved++
          savedItems.push(link.title || link.url)
        } else {
          skipped++
        }
      }

      const result = { saved, skipped, items: savedItems.slice(0, 20) }
      await saveScrapeCache('assignments', cacheKey, result, 24)

      return NextResponse.json({ ...result, cached: false })
    }

    // ── Action: save-url ─────────────────────────────────────────────────────
    // Save a single PDF URL directly to DB (no S3 upload — resource-saving)
    // Thumbnail is generated from the PDF first page and stored in S3.
    if (action === 'save-url') {
      const {
        fileUrl,
        title,
        programme,
        courseCode,
        subject,
        materialType = 'notes',
        semester,
        examYear,
        examType,
        accessType = 'free',
        price = 0,
        tags = [],
        source,
      } = body

      if (!fileUrl || !title) {
        return NextResponse.json({ error: 'fileUrl and title are required' }, { status: 400 })
      }

      const type = normalizeMaterialType(materialType)
      const normalizedCode = normalizeCourseCode(courseCode || detectCourseCode(`${title} ${subject || ''}`))

      // Check for duplicate
      const existingId = await checkDuplicate(fileUrl, type)
      if (existingId) {
        let thumbnailUrl: string | null = null
        const existingRow = await queryOptional<{ thumbnail_url: string | null }>(
          `select thumbnail_url from marketplace_materials where id = $1 limit 1`,
          [existingId],
        )
        thumbnailUrl = existingRow?.rows[0]?.thumbnail_url || null
        if (!thumbnailUrl) {
          const persisted = await persistMaterialThumbnail(existingId, fileUrl)
          thumbnailUrl = persisted.thumbnailUrl
        }
        await approveListing(existingId)
        return NextResponse.json({
          success: true,
          duplicate: true,
          listing: { id: existingId },
          thumbnailUrl,
          message: thumbnailUrl
            ? 'Material already exists — thumbnail backfilled.'
            : 'Material already exists — it has been approved.',
        })
      }

      // Download PDF buffer (needed for both verification and thumbnail)
      const MAX_PDF_BYTES = 25 * 1024 * 1024
      let pdfBuffer: Buffer | null = null
      let pdfDownloadError = ''
      const fetched = await fetchPdfBuffer(fileUrl, { timeoutMs: 30000, maxBytes: MAX_PDF_BYTES })
      if (fetched.ok) {
        pdfBuffer = fetched.buffer
      } else {
        pdfDownloadError = fetched.error
      }

      // Verify PDF if buffer download failed
      if (!pdfBuffer) {
        const isPdf = body.verified === true || await verifyPdfUrl(fileUrl)
        if (!isPdf) {
          return NextResponse.json({
            error: `URL does not point to a valid PDF file. Download attempt: ${pdfDownloadError}`,
          }, { status: 400 })
        }
      }

      // Generate thumbnail from first page (best-effort — never blocks save)
      let thumbnailUrl: string | null = body.thumbnailUrl || body.previewUrl || null
      let thumbnailError = ''
      if (!thumbnailUrl && pdfBuffer) {
        try {
          const { uploadPdfThumbnail } = await import('@/lib/s3-storage')
          thumbnailUrl = await uploadPdfThumbnail(pdfBuffer)
          if (!thumbnailUrl) {
            thumbnailError = 'S3 not configured or upload returned null'
          }
        } catch (thumbErr: any) {
          thumbnailError = thumbErr?.message || 'Unknown thumbnail error'
          console.error('Thumbnail generation error:', thumbErr)
        }
      } else if (!thumbnailUrl && !pdfBuffer) {
        thumbnailError = `PDF buffer not available (${pdfDownloadError})`
      }

      // Count pages from already-downloaded buffer
      let pageCount = body.pageCount || 0
      if (!pageCount && pdfBuffer) {
        const text = pdfBuffer.toString('latin1')
        const matches = text.match(/\/Type\s*\/Page[^s]/g)
        pageCount = matches ? matches.length : 0
      }
      if (!pageCount) pageCount = await getPageCount(fileUrl)

      const pricePaise = Math.max(0, Math.round(Number(price) * 100))
      const allTags = Array.from(new Set([
        ...Array.isArray(tags) ? tags : String(tags).split(',').map((t: string) => t.trim()),
        'ignou',
        programme?.toLowerCase(),
        normalizedCode?.toLowerCase(),
        source ? 'scraped' : 'ai-import',
      ].filter(Boolean)))

      const listing = await createMaterialListing({
        title,
        description: body.description || `${type} for IGNOU ${programme || ''} ${normalizedCode || ''}`.trim(),
        materialType: type,
        programme: programme?.toUpperCase(),
        courseCode: normalizedCode || undefined,
        subject,
        semester,
        examYear,
        examType,
        accessType: pricePaise > 0 ? 'paid' : accessType,
        pricePaise,
        fileUrl,
        previewUrl: thumbnailUrl || undefined,
        thumbnailUrl: thumbnailUrl || undefined,
        tags: allTags,
        sellerName: 'Admin AI Import',
      })

      if (listing === 'duplicate') {
        return NextResponse.json({ success: true, duplicate: true, message: 'Duplicate — already in database.' })
      }

      if (!listing) {
        return NextResponse.json({ error: 'Database is not enabled or listing could not be saved.' }, { status: 503 })
      }

      await approveListing(listing.id)

      return NextResponse.json({
        success: true,
        listing,
        pageCount,
        thumbnailUrl,
        thumbnailError: thumbnailUrl ? undefined : thumbnailError,
        message: `Saved and approved: ${title}${thumbnailUrl ? ' (with thumbnail)' : ` (no thumbnail: ${thumbnailError})`}`,
      }, { status: 201 })
    }

    // ── Action: bulk-save-urls ────────────────────────────────────────────────
    // Save an array of PDFs. Generates thumbnails for the first 5 items.
    if (action === 'bulk-save-urls') {
      const items = Array.isArray(body.items) ? body.items : []
      if (items.length === 0) {
        return NextResponse.json({ error: 'items array is required' }, { status: 400 })
      }

      const { uploadPdfThumbnail } = await import('@/lib/s3-storage')
      const MAX_PDF_BYTES = 25 * 1024 * 1024
      // Only generate thumbnails for first 5 items to stay within 60s timeout
      const THUMB_LIMIT = 5
      const results: Array<{ title: string; id?: string; status: string; thumbnailUrl?: string }> = []

      for (const item of items.slice(0, 30)) {
        const type = normalizeMaterialType(item.materialType || item.type || 'notes')
        const code = normalizeCourseCode(item.courseCode || detectCourseCode(`${item.title} ${item.subject || ''}`))
        const fileUrl = String(item.url || item.fileUrl || '')
        if (!fileUrl || !item.title) {
          results.push({ title: item.title || '(no title)', status: 'skipped-missing-url' })
          continue
        }

        const existingId = await checkDuplicate(fileUrl, type)
        if (existingId) {
          await approveListing(existingId)
          results.push({ title: item.title, id: existingId, status: 'duplicate-approved' })
          continue
        }

        // Try to generate thumbnail for early items
        let thumbUrl: string | undefined
        const savedSoFar = results.filter(r => r.status === 'saved').length
        if (savedSoFar < THUMB_LIMIT) {
          try {
            const fetched = await fetchPdfBuffer(fileUrl, { timeoutMs: 20000, maxBytes: MAX_PDF_BYTES })
            if (fetched.ok) {
              const { uploadPdfThumbnail } = await import('@/lib/s3-storage')
              const generated = await uploadPdfThumbnail(fetched.buffer)
              if (generated) thumbUrl = generated
            }
          } catch {
            // non-fatal — continue without thumbnail
          }
        }

        const listing = await createMaterialListing({
          title: item.title,
          description: item.description || item.paragraph || '',
          materialType: type,
          programme: item.programme?.toUpperCase(),
          courseCode: code || undefined,
          subject: item.subject,
          semester: item.semester,
          accessType: 'free',
          pricePaise: 0,
          fileUrl,
          thumbnailUrl: thumbUrl || item.thumbnailUrl || undefined,
          previewUrl: thumbUrl || item.thumbnailUrl || undefined,
          tags: ['ignou', 'ai-import', item.programme?.toLowerCase(), code?.toLowerCase()].filter(Boolean) as string[],
          sellerName: 'Admin AI Import',
        })

        if (listing && listing !== 'duplicate') {
          await approveListing(listing.id)
          results.push({ title: item.title, id: listing.id, status: 'saved', thumbnailUrl: thumbUrl })
        } else {
          results.push({ title: item.title, status: 'duplicate' })
        }
      }

      const saved = results.filter(r => r.status === 'saved').length
      const skipped = results.filter(r => r.status.startsWith('duplicate') || r.status.startsWith('skipped')).length
      const withThumbs = results.filter(r => r.thumbnailUrl).length

      return NextResponse.json({ success: true, saved, skipped, withThumbs, results })
    }

    // ── Action: backfill-thumbnails ───────────────────────────────────────────
    // Generate thumbnails for up to 10 approved materials that have no thumbnail.
    // Call repeatedly to process all records.
    if (action === 'backfill-thumbnails') {
      const batchSize = Math.min(Number(body.batchSize || 5), 10)
      const rows = await queryOptional<{ id: string; file_url: string; title: string }>(
        `select id, file_url, title
         from marketplace_materials
         where status = 'approved'
           and coalesce(nullif(thumbnail_url, ''), nullif(preview_url, '')) is null
           and (
             file_url ilike '%.pdf%'
             or file_url ilike '%/viewFile/%'
             or file_url ilike '%ignou%'
           )
         order by created_at desc
         limit $1`,
        [batchSize]
      )
      const pending = rows?.rows ?? []
      if (pending.length === 0) {
        return NextResponse.json({ success: true, processed: 0, message: 'All materials already have thumbnails.' })
      }

      let processed = 0
      let failed = 0
      const log: string[] = []

      for (const row of pending) {
        const persisted = await persistMaterialThumbnail(row.id, row.file_url)
        if (persisted.thumbnailUrl) {
          processed++
          log.push(`OK ${row.title}`)
        } else {
          failed++
          log.push(`ERR ${row.title}: ${persisted.error || 'unknown'}`)
        }
      }

      return NextResponse.json({ success: true, processed, failed, remaining: pending.length - processed, log })
    }

    // ── Action: generate-thumbnail ────────────────────────────────────────────
    // Backfill a thumbnail for an already-saved material (by DB id + fileUrl)
    if (action === 'generate-thumbnail') {
      const { id, fileUrl: thumbFileUrl } = body
      if (!id || !thumbFileUrl) {
        return NextResponse.json({ error: 'id and fileUrl are required' }, { status: 400 })
      }

      const persisted = await persistMaterialThumbnail(String(id), String(thumbFileUrl))
      if (!persisted.thumbnailUrl) {
        const status = persisted.error?.includes('S3') ? 503 : 502
        return NextResponse.json({ error: persisted.error || 'Thumbnail generation failed' }, { status })
      }

      return NextResponse.json({ success: true, thumbnailUrl: persisted.thumbnailUrl })
    }

    return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
  } catch (error) {
    console.error('AI import scrape failed:', error)
    return NextResponse.json({ error: 'Import failed' }, { status: 500 })
  }
}
