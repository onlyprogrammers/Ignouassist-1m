import { NextRequest, NextResponse } from "next/server"
import * as cheerio from "cheerio"

export const runtime = "nodejs"

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

/**
 * Extract Google Drive file ID from various Drive URL formats:
 *  - https://drive.google.com/file/d/<ID>/view
 *  - https://drive.google.com/open?id=<ID>
 *  - https://drive.google.com/uc?id=<ID>
 *  - https://docs.google.com/document/d/<ID>/...
 */
function extractGoogleDriveId(url: string): string | null {
  try {
    const parsed = new URL(url)
    const host = parsed.hostname

    if (!host.includes("google.com")) return null

    // /file/d/<ID>/... or /document/d/<ID>/... or /presentation/d/<ID>/...
    const pathMatch = parsed.pathname.match(/\/d\/([a-zA-Z0-9_-]{10,})/)
    if (pathMatch) return pathMatch[1]

    // ?id=<ID>
    const idParam = parsed.searchParams.get("id")
    if (idParam && idParam.length >= 10) return idParam

    return null
  } catch {
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()
    const sourceUrl = String(url || "").trim()
    if (!isValidHttpUrl(sourceUrl)) {
      return NextResponse.json({ error: "Valid URL is required" }, { status: 400 })
    }

    // ── Google Drive ──────────────────────────────────────────────────────────
    const driveId = extractGoogleDriveId(sourceUrl)
    if (driveId) {
      // Direct download URL (works for files shared with "Anyone with the link")
      const resolvedFileUrl = `https://drive.google.com/uc?export=download&id=${driveId}`
      // Embed preview URL (renders the PDF viewer inside an iframe)
      const previewEmbedUrl = `https://drive.google.com/file/d/${driveId}/preview`
      return NextResponse.json({
        resolvedFileUrl,
        previewEmbedUrl,
        driveId,
        detectedTitle: "Google Drive PDF",
        isGoogleDrive: true,
      })
    }

    // ── Direct PDF link ───────────────────────────────────────────────────────
    if (/\.pdf($|\?)/i.test(sourceUrl)) {
      return NextResponse.json({
        resolvedFileUrl: sourceUrl,
        detectedTitle: "PDF material",
      })
    }

    // ── Generic page — scrape for PDF links ──────────────────────────────────
    const response = await fetch(sourceUrl, {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
    })
    if (!response.ok) {
      return NextResponse.json({ error: `Could not fetch link (${response.status})` }, { status: 502 })
    }

    const html = await response.text()
    const $ = cheerio.load(html)
    const title =
      $("meta[property='og:title']").attr("content") ||
      $("meta[name='title']").attr("content") ||
      $("title").text().trim() ||
      "Imported material"

    let pdfUrl = ""
    $("a[href]").each((_, element) => {
      if (pdfUrl) return
      const href = $(element).attr("href")
      if (!href) return
      const absolute = new URL(href, sourceUrl).toString()
      if (/\.pdf($|\?)/i.test(absolute)) {
        pdfUrl = absolute
      }
    })

    return NextResponse.json({
      resolvedFileUrl: pdfUrl || sourceUrl,
      detectedTitle: title,
    })
  } catch (error) {
    console.error("resolve-link failed:", error)
    return NextResponse.json({ error: "Could not resolve link" }, { status: 500 })
  }
}
