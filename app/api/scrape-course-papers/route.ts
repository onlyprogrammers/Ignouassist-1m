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
  papersByYear: {
    [year: string]: PaperLink[]
  }
}

// Function to parse different date formats
function extractYearAndMonth(dateStr: string): { year: string; month: string } {
  // Handle formats like "June 2011", "December 2020", "Dec 2023", "JUNE 2011"
  const dateMatch = dateStr.match(/(\w+)\s+(\d{4})/i)
  if (dateMatch) {
    const monthName = dateMatch[1].toLowerCase()
    const year = dateMatch[2]

    // Normalize month names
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

    return {
      year: year,
      month: normalizedMonth
    }
  }

  return { year: '0000', month: 'Unknown' }
}

async function scrapeCourseFromIgnou(courseSlug: string): Promise<CourseData> {
  const courseUrl = `https://www.ignouassignmentguru.com/${courseSlug}/`

  try {
    // First, fetch the main course page to find the papers link
    const mainResponse = await fetch(courseUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    })

    if (!mainResponse.ok) {
      throw new Error(`Failed to fetch course page: ${mainResponse.statusText}`)
    }

    const mainHtml = await mainResponse.text()
    const $main = cheerio.load(mainHtml)

    // Extract course info
    const pageTitle = $main('h1, h2').first().text().trim()
    const courseCode = courseSlug.toUpperCase()
    const courseName = pageTitle || courseSlug

    // Find the "Previous Year Question Papers" link
    let papersUrl = ''
    $main('a').each((_, link) => {
      const linkText = $main(link).text().toLowerCase().trim()
      const href = $main(link).attr('href')
      if (href && (
        linkText.includes('previous year question papers') ||
        linkText.includes('question papers') ||
        linkText.includes('previous papers')
      )) {
        papersUrl = href.startsWith('http') ? href : `https://www.ignouassignmentguru.com${href}`
        console.log('Found papers link:', linkText, '->', papersUrl)
        return false // break the loop
      }
    })

    // Check if the course page itself has paper download links
    const papersByYear: { [year: string]: PaperLink[] } = {}
    $main('a').each((_, link) => {
      const href = $main(link).attr('href')
      const text = $main(link).text().toLowerCase().trim()
      if (href && href.includes('assignmentguru.co.in') && (text.includes('download') || text.includes('paper') || text.includes('question') || text.includes('exam'))) {
        // This is a direct download link on the course page
        console.log('Found direct download link on course page:', href)
        // Extract date from the link or surrounding text
        const linkText = $main(link).text().trim()
        const { year, month } = extractYearAndMonth(linkText)
        
        if (year !== '0000') {
          if (!papersByYear[year]) {
            papersByYear[year] = []
          }
          papersByYear[year].push({
            date: `${month} ${year}`,
            year: year,
            month: month,
            url: href
          })
        }
      }
    })

    // If we found papers directly on the course page, use those
    if (Object.keys(papersByYear).length > 0) {
      console.log('Found papers directly on course page')
      // Sort and return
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
        courseName,
        papersByYear: sortedPapersByYear
      }
    }

    // If no direct link found, try multiple URL patterns
    if (!papersUrl) {
      const possibleUrls = [
        `https://www.ignouassignmentguru.com/${courseSlug}/papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-previous-year-question-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-english-previous-year-question-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-hindi-previous-year-question-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-question-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-papers/`,
        `https://www.ignouassignmentguru.com/previous-year-question-papers-${courseSlug}/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-exam-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-question-paper/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-paper/`
      ]

      console.log('Trying URL patterns for course:', courseSlug)

      // Try each URL directly instead of HEAD requests
      for (const url of possibleUrls) {
        try {
          console.log('Trying URL:', url)
          const testResponse = await fetch(url, {
            method: 'GET', // Use GET instead of HEAD to avoid blocking
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
          })

          console.log('URL response status:', url, testResponse.status)

          if (testResponse.status === 200) {
            // Check if the page actually contains paper links
            const pageContent = await testResponse.text()
            // Skip if it's clearly an image (check content, not just headers)
            if (pageContent.length < 1000 && !pageContent.includes('<html') && !pageContent.includes('<table')) {
              console.log('Skipping non-HTML content URL:', url)
              continue
            }
            if (pageContent.includes('table') || pageContent.includes('download') || pageContent.includes('paper') || pageContent.includes('exam') || pageContent.includes('assignmentguru.co.in')) {
              papersUrl = url
              console.log('Found working papers URL:', url)
              break
            }
          }
        }
        catch (error) {
          console.log('Error testing URL:', url, (error as Error).message)
          continue
        }
      }
    }

    // If still no URL found, try one more comprehensive approach
    if (!papersUrl) {
      console.log('No papers URL found through standard methods, trying fallback approach')

      // Try to find any link that might lead to papers
      const allLinks: Array<{ text: string; href: string }> = []
      $main('a').each((_, link) => {
        const href = $main(link).attr('href')
        const text = $main(link).text().toLowerCase().trim()
        if (href && (text.includes('paper') || text.includes('question') || text.includes('exam'))) {
          allLinks.push({
            text,
            href: href.startsWith('http') ? href : `https://www.ignouassignmentguru.com${href}`
          })
        }
      })

      console.log('Found potential paper links:', allLinks.length)
      allLinks.forEach(link => console.log('  -', link.text, '->', link.href))

      // Try each potential link
      for (const link of allLinks.slice(0, 3)) { // Try first 3 to avoid too many requests
        try {
          console.log('Testing potential papers link:', link.href)
          const testResponse = await fetch(link.href, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
          })

          if (testResponse.ok) {
            const pageContent = await testResponse.text()
            // Check if this page has paper download links
            if (pageContent.includes('assignmentguru.co.in') && (pageContent.includes('download') || pageContent.includes('paper'))) {
              papersUrl = link.href
              console.log('Found papers page via fallback:', papersUrl)
              break
            }
          }
        } catch (error) {
          console.log('Error testing fallback link:', link.href, (error as Error).message)
          continue
        }
      }
    }

    // If no papers found on course page, try URL patterns
    if (Object.keys(papersByYear).length === 0) {
      console.log('No papers found on course page, trying URL patterns')

      // Try multiple URL patterns
      const possibleUrls = [
        `https://www.ignouassignmentguru.com/${courseSlug}/papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-previous-year-question-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-english-previous-year-question-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-hindi-previous-year-question-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-question-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-papers/`,
        `https://www.ignouassignmentguru.com/previous-year-question-papers-${courseSlug}/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-exam-papers/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-question-paper/`,
        `https://www.ignouassignmentguru.com/${courseSlug}-paper/`
      ]

      for (const url of possibleUrls) {
        try {
          console.log('Trying URL:', url)
          const testResponse = await fetch(url, {
            method: 'GET',
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
          })

          console.log('URL response status:', url, testResponse.status)

          if (testResponse.status === 200) {
            // Check if the page actually contains paper links
            const pageContent = await testResponse.text()
            // Skip if it's clearly an image (check content, not just headers)
            if (pageContent.length < 1000 && !pageContent.includes('<html') && !pageContent.includes('<table')) {
              console.log('Skipping non-HTML content URL:', url)
              continue
            }
            if (pageContent.includes('table') || pageContent.includes('download') || pageContent.includes('paper') || pageContent.includes('exam') || pageContent.includes('assignmentguru.co.in')) {
              papersUrl = url
              console.log('Found working papers URL:', url)
              break
            }
          }
        }
        catch (error) {
          console.log('Error testing URL:', url, (error as Error).message)
          continue
        }
      }

      // If we found a papers URL, parse it
      if (papersUrl) {
        console.log('Papers URL:', papersUrl)

        // Now fetch the papers page
        const papersResponse = await fetch(papersUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        })

        if (papersResponse.ok) {
          const papersHtml = await papersResponse.text()
          const $papers = cheerio.load(papersHtml)

          // Parse all tables on the papers page
          $papers('table').each((tableIdx, table) => {
            const rows = $papers(table).find('tr')

            rows.each((rowIdx, row) => {
              const cells = $papers(row).find('td')

              if (cells.length >= 2) {
                let dateStr = ''
                let linkUrl = ''
                let foundDate = false

                // Handle different table structures
                cells.each((cellIdx, cell) => {
                  const cellText = $papers(cell).text().trim()
                  const cellLink = $papers(cell).find('a').attr('href')

                  // Check if this cell contains a date pattern
                  const hasDate = /\w+\s+\d{4}/i.test(cellText)

                  if (hasDate && !foundDate) {
                    dateStr = cellText
                    if (cellLink) {
                      linkUrl = cellLink
                    }
                    foundDate = true
                  } else if (!foundDate && cellLink && !linkUrl) {
                    // Try to extract date from link if visible text is minimal
                    const linkText = $papers(cell).find('a').text().trim()
                    if (/\w+\s+\d{4}/i.test(linkText)) {
                      dateStr = linkText
                      linkUrl = cellLink
                      foundDate = true
                    }
                  } else if (foundDate && !linkUrl && cellLink) {
                    // If we found date but not link yet, try this cell
                    linkUrl = cellLink
                  }
                })

                // If we didn't find a dedicated link cell, use the link from date cell
                if (!linkUrl && cells.length >= 1) {
                  const firstCellLink = $papers(cells[0]).find('a').attr('href')
                  if (firstCellLink) {
                    linkUrl = firstCellLink
                  }
                }

                // Process the extracted data
                if (dateStr && linkUrl) {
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
        }
      }
    }

    // Sort years in descending order
    const sortedPapersByYear: { [year: string]: PaperLink[] } = {}
    Object.keys(papersByYear)
      .sort((a, b) => parseInt(b) - parseInt(a))
      .forEach(year => {
        // Sort papers within each year by month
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
      courseName,
      papersByYear: sortedPapersByYear
    }
  } catch (error) {
    console.error('Scraping error:', error)
    throw error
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
    const courseData = await scrapeCourseFromIgnou(courseSlug)
    return NextResponse.json(courseData)
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to scrape course: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    )
  }
}
