import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'

interface PaperLink {
  date: string
  year: string
  url: string
  month: string
}

interface CourseData {
  courseCode: string
  courseName: string
  courseLink: string
  papersByYear: {
    [year: string]: PaperLink[]
  }
}

// Function to parse different date formats
function extractYearAndMonth(dateStr: string): { year: string; month: string } {
  const dateMatch = dateStr.match(/(\w+)\s+(\d{4})/i)
  if (dateMatch) {
    const monthName = dateMatch[1].toLowerCase()
    const year = dateMatch[2]

    const monthMap: { [key: string]: string } = {
      january: 'January', jan: 'January',
      february: 'February', feb: 'February',
      march: 'March', mar: 'March',
      april: 'April', apr: 'April',
      may: 'May',
      june: 'June', jun: 'June',
      july: 'July', jul: 'July',
      august: 'August', aug: 'August',
      september: 'September', sep: 'September', sept: 'September',
      october: 'October', oct: 'October',
      november: 'November', nov: 'November',
      december: 'December', dec: 'December',
    }

    const normalizedMonth = monthMap[monthName] || monthName
    return { year: year, month: normalizedMonth }
  }

  return { year: '0000', month: 'Unknown' }
}

async function scrapePapersFromUrl(pageUrl: string, courseCode: string, courseName: string): Promise<CourseData> {
  const papersByYear: { [year: string]: PaperLink[] } = {}

  try {
    const response = await fetch(pageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.statusText}`)
    }

    const html = await response.text()
    const $ = cheerio.load(html)

    // First try to extract title if not provided
    let pageTitle = courseName
    if (courseName === 'Course') {
      const titleElement = $('h1, h2, title').first().text().trim()
      if (titleElement) {
        pageTitle = titleElement
      }
    }

    // Parse all tables on the page
    $('table').each((tableIdx, table) => {
      const rows = $(table).find('tr')
      const columnCount = $(table).find('tr').first().find('td, th').length

      rows.each((rowIdx, row) => {
        const cells = $(row).find('td')

        if (cells.length >= 2) {
          let dateStr = ''
          let linkUrl = ''
          let foundDate = false
          let foundLink = false

          // Check what we have in this row
          for (let i = 0; i < cells.length; i++) {
            const cellText = $(cells[i]).text().trim()
            const cellLink = $(cells[i]).find('a').attr('href')

            // Look for date patterns
            if (!foundDate && /\d{4}/.test(cellText) && /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(cellText)) {
              dateStr = cellText
              foundDate = true
            }

            // Look for download links
            if (!foundLink && cellLink && (cellLink.includes('assignmentguru') || cellLink.includes('download') || cellLink.includes('paper'))) {
              linkUrl = cellLink.startsWith('http') ? cellLink : new URL(cellLink, pageUrl).href
              foundLink = true
            }
          }

          // If we found both date and link, add it
          if (foundDate && foundLink && dateStr && linkUrl) {
            const { year, month } = extractYearAndMonth(dateStr)
            if (year !== '0000') {
              if (!papersByYear[year]) {
                papersByYear[year] = []
              }
              papersByYear[year].push({
                date: `${month} ${year}`,
                year: year,
                month: month,
                url: linkUrl
              })
            }
          }
        }
      })
    })

    // Sort papers by year and month
    const sortedPapersByYear: { [year: string]: PaperLink[] } = {}
    Object.keys(papersByYear)
      .sort((a, b) => parseInt(b) - parseInt(a))
      .forEach(year => {
        const monthOrder: { [key: string]: number } = {
          'January': 1, 'February': 2, 'March': 3, 'April': 4,
          'May': 5, 'June': 6, 'July': 7, 'August': 8,
          'September': 9, 'October': 10, 'November': 11, 'December': 12
        }

        sortedPapersByYear[year] = papersByYear[year].sort((a, b) => {
          return (monthOrder[b.month] || 0) - (monthOrder[a.month] || 0)
        })
      })

    return {
      courseCode,
      courseName: pageTitle,
      courseLink: pageUrl,
      papersByYear: sortedPapersByYear
    }
  } catch (error) {
    console.error('Error scraping papers:', error)
    return {
      courseCode,
      courseName,
      courseLink: pageUrl,
      papersByYear: {}
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const pageUrl = searchParams.get('url')
    const courseCode = searchParams.get('code') || 'UNKNOWN'
    const courseName = searchParams.get('name') || 'Course'

    if (!pageUrl) {
      return NextResponse.json(
        { error: 'URL parameter is required' },
        { status: 400 }
      )
    }

    const result = await scrapePapersFromUrl(pageUrl, courseCode, courseName)
    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to scrape papers' },
      { status: 500 }
    )
  }
}
