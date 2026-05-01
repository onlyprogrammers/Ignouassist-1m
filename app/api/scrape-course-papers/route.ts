import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'
import axios from 'axios'

interface PaperLink {
  date: string
  year: string
  url: string
  month: string
}

interface CourseData {
  courseCode: string
  courseName: string
  papersByYear: {
    [year: string]: PaperLink[]
  }
}

// Extract year + month
function extractYearAndMonth(text: string) {
  const match = text.match(/(\w+)\s+(20\d{2})/i)
  if (!match) return { year: '0000', month: 'Unknown' }

  const monthRaw = match[1].toLowerCase()
  const year = match[2]

  const map: any = {
    jan: 'January', january: 'January',
    feb: 'February', february: 'February',
    mar: 'March', march: 'March',
    apr: 'April', april: 'April',
    may: 'May',
    jun: 'June', june: 'June',
    jul: 'July', july: 'July',
    aug: 'August', august: 'August',
    sep: 'September', sept: 'September', september: 'September',
    oct: 'October', october: 'October',
    nov: 'November', november: 'November',
    dec: 'December', december: 'December',
  }

  return { year, month: map[monthRaw] || 'Unknown' }
}

async function scrapeCourseFromIgnou(courseSlug: string): Promise<CourseData> {
  const url = `https://www.ignouassignmentguru.com/${courseSlug}/`

  const papersByYear: Record<string, PaperLink[]> = {}

  try {
    // ✅ Stable request (fix timeout)
    const res = await axios.get(url, {
      timeout: 20000,
      headers: { 'User-Agent': 'Mozilla/5.0' }
    })

    const $ = cheerio.load(res.data)

    const courseName = $('h1, h2').first().text().trim() || courseSlug
    const courseCode = courseSlug.toUpperCase()

    // 🔥 MAIN FIX: scrape ALL links (not only tables)
    $('a').each((_, el) => {
      const text = $(el).text().trim()
      const href = $(el).attr('href')

      if (!href || !text) return

      // filter only relevant links
      if (!/paper|question|exam/i.test(text)) return

      const { year, month } = extractYearAndMonth(text)
      if (year === '0000') return

      const fullUrl = href.startsWith('http')
        ? href
        : new URL(href, url).href

      if (!papersByYear[year]) papersByYear[year] = []

      // remove duplicates
      if (!papersByYear[year].some(p => p.url === fullUrl)) {
        papersByYear[year].push({
          date: `${month} ${year}`,
          year,
          month,
          url: fullUrl,
        })
      }
    })

    // ✅ Sort
    const monthOrder: any = {
      January: 1, February: 2, March: 3, April: 4,
      May: 5, June: 6, July: 7, August: 8,
      September: 9, October: 10, November: 11, December: 12
    }

    const sorted: Record<string, PaperLink[]> = {}

    Object.keys(papersByYear)
      .sort((a, b) => parseInt(b) - parseInt(a))
      .forEach(year => {
        sorted[year] = papersByYear[year].sort(
          (a, b) => (monthOrder[b.month] || 0) - (monthOrder[a.month] || 0)
        )
      })

    return {
      courseCode,
      courseName,
      papersByYear: sorted
    }

  } catch (err) {
    console.error('Scraping error:', err)
    throw err
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const courseSlug = searchParams.get('course')

  if (!courseSlug) {
    return NextResponse.json(
      { error: 'Course slug is required' },
      { status: 400 }
    )
  }

  try {
    const data = await scrapeCourseFromIgnou(courseSlug)
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Scraping failed' },
      { status: 500 }
    )
  }
}