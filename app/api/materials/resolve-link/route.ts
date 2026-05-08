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

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()
    const sourceUrl = String(url || "").trim()
    if (!isValidHttpUrl(sourceUrl)) {
      return NextResponse.json({ error: "Valid URL is required" }, { status: 400 })
    }

    if (/\.pdf($|\?)/i.test(sourceUrl)) {
      return NextResponse.json({
        resolvedFileUrl: sourceUrl,
        detectedTitle: "PDF material",
      })
    }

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

    if (!pdfUrl) {
      return NextResponse.json({
        resolvedFileUrl: sourceUrl,
        detectedTitle: title,
      })
    }

    return NextResponse.json({
      resolvedFileUrl: pdfUrl,
      detectedTitle: title,
    })
  } catch (error) {
    console.error("resolve-link failed:", error)
    return NextResponse.json({ error: "Could not resolve link" }, { status: 500 })
  }
}
