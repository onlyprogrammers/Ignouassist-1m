import { NextRequest, NextResponse } from 'next/server'
import * as cheerio from 'cheerio'
import { readSessionToken, SESSION_COOKIE } from '@/lib/auth'

export const runtime = 'nodejs'
export const maxDuration = 30

type SearchCandidate = {
  title: string
  url: string
  snippet: string
  mime?: string
  fileFormat?: string
  provider?: string
}

type SearchResult = SearchCandidate & {
  verifiedBy?: string
}

type ProviderSearchResponse = {
  candidates: SearchCandidate[]
  warning?: string
}

type SearchProvider = {
  id: 'google' | 'serper' | 'tavily' | 'brave' | 'googleHtml'
  label: string
  enabled: boolean
  search: (queries: string[], baseQuery: string) => Promise<ProviderSearchResponse[]>
}

function isAdmin(request: NextRequest) {
  const session = readSessionToken(request.cookies.get(SESSION_COOKIE)?.value)
  const demoEmail = (process.env.ADMIN_DEMO_EMAIL || 'admin@ignoustudyguide.com').toLowerCase()
  return session?.role === 'admin' || session?.email === demoEmail
}

function detectCourseCode(value: string) {
  const match = value.toUpperCase().match(/[A-Z]{2,5}[-\s]?\d{2,4}/)?.[0] || ''
  return normalizeCourseCode(match)
}

function inferContentType(value: string) {
  const text = value.toLowerCase()
  if (text.includes('question paper') || text.includes('previous paper')) return 'Question Paper'
  if (text.includes('assignment')) return text.includes('solved') ? 'Solved Assignment' : 'Assignment'
  if (text.includes('book') || text.includes('block')) return 'Book'
  if (text.includes('project')) return 'Project'
  if (text.includes('practical')) return 'Practical'
  if (text.includes('guide')) return 'Guide'
  if (text.includes('egyankosh')) return 'eGyankosh'
  return 'Notes'
}

function sourceFromUrl(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'unknown source'
  }
}

const programmeAliases: Record<string, string[]> = {
  BCA: ['BCA', 'BACHELOR OF COMPUTER APPLICATIONS', 'BACHELOR OF COMPUTER APPLICATION'],
  MCA: ['MCA', 'MASTER OF COMPUTER APPLICATIONS', 'MASTER OF COMPUTER APPLICATION'],
  BCOM: ['BCOM', 'B.COM', 'BACHELOR OF COMMERCE'],
  MCOM: ['MCOM', 'M.COM', 'MASTER OF COMMERCE'],
  BA: ['BA', 'B.A.', 'BACHELOR OF ARTS'],
  MA: ['MA', 'M.A.', 'MASTER OF ARTS'],
  BSC: ['BSC', 'B.SC', 'BACHELOR OF SCIENCE'],
  MSC: ['MSC', 'M.SC', 'MASTER OF SCIENCE'],
  MBA: ['MBA', 'MASTER OF BUSINESS ADMINISTRATION'],
}

function compactText(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]+/g, '')
}

function hasPdfExtension(url: string) {
  try {
    const parsed = new URL(url)
    return /\.pdf$/i.test(parsed.pathname) || /(^|[?&])[^=]*=.+\.pdf($|[&#])/i.test(parsed.search)
  } catch {
    return /\.pdf($|[?#])/i.test(url)
  }
}

function normalizeGoogleHref(href: string) {
  if (!href) return ''
  if (href.startsWith('/url?')) {
    const parsed = new URL(href, 'https://www.google.com')
    return parsed.searchParams.get('q') || ''
  }
  if (href.startsWith('http')) return href
  return ''
}

function absoluteHref(href: string, baseUrl: string) {
  try {
    return new URL(href, baseUrl).toString()
  } catch {
    return ''
  }
}

function cleanTitle(value: string, fallback = 'IGNOU PDF material') {
  return value
    .replace(/[–—]/g, '-')
    .replace(/â|â€“|â€”/g, '-')
    .replace(/Â|Ã.|â|â|â/g, '')
    .replace(/\[[^\]]*pdf[^\]]*\]/gi, '')
    .replace(/\bpdf\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140) || fallback
}

function normalizeCourseCode(value: string) {
  const compact = value
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^([A-Z]{2,5})(\d{2,4})$/, '$1-$2')
    .replace(/^-+|-+$/g, '')
  const match = compact.match(/^([A-Z]{2,5})-(\d{2})$/)
  return match ? `${match[1]}-0${match[2]}` : compact
}

function courseCodeMatches(text: string, courseCode: string) {
  if (!courseCode) return true
  const normalized = normalizeCourseCode(courseCode)
  if (!normalized) return true
  return compactText(text).includes(compactText(normalized))
}

function programmeMatches(text: string, programme: string) {
  if (!programme) return true
  const aliases = programmeAliases[programme.toUpperCase()] || [programme]
  const haystack = compactText(text)
  return aliases.some((alias) => haystack.includes(compactText(alias)))
}

function isGenericOrWrongMaterial(text: string) {
  return /\b(common prospectus|prospectus|admission|handbook|programme guide|student handbook|fee structure|notification)\b/i.test(text)
}

function materialTypeMatches(text: string, requestedType: string) {
  const type = requestedType.toLowerCase()
  if (!type || type === 'all') return true
  const haystack = text.toLowerCase()

  if (type.includes('assignment')) return haystack.includes('assignment')
  if (type.includes('question paper')) return haystack.includes('question paper') || haystack.includes('pre-question') || haystack.includes('previous paper') || /\/qp[a-z0-9-]*\//i.test(text)
  if (type.includes('book') || type.includes('egyankosh')) return !haystack.includes('assignment') && !haystack.includes('question paper')
  if (type.includes('notes')) return !haystack.includes('assignment') && !haystack.includes('question paper') && !haystack.includes('pre-question') && !/\/qp[a-z0-9-]*\//i.test(text)
  return true
}

function relevanceScore(candidate: SearchCandidate, programme: string, courseCode: string, requestedType: string) {
  const text = `${candidate.title} ${candidate.snippet} ${candidate.url}`
  if (isGenericOrWrongMaterial(text)) return -100
  if (courseCode && !courseCodeMatches(text, courseCode)) return -100
  if (!materialTypeMatches(text, requestedType)) return -50

  let score = 0
  if (courseCodeMatches(text, courseCode)) score += 60
  if (programmeMatches(text, programme)) score += 35
  if (hasPdfExtension(candidate.url)) score += 20
  if (/egyankosh|ignou\.ac\.in|webservices\.ignou\.ac\.in/i.test(candidate.url)) score += 15
  if (/downloads|blocks|egyankosh/i.test(candidate.url)) score += 10
  if (/assignments|pre-question|question paper|\/qp[a-z0-9-]*\//i.test(text) && requestedType.toLowerCase().includes('notes')) score -= 40
  return score
}

function inferSubject(title: string, fallback: string) {
  const cleaned = cleanTitle(title)
    .replace(/^ignou\s*[-:]?\s*/i, '')
    .replace(/\bIIS Windows Server\b/gi, '')
    .replace(/\bIGNOU\b/gi, '')
    .replace(/\s*-\s*$/g, '')
    .trim()
  return (fallback || cleaned || 'Study Material').slice(0, 80)
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 8000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; IGNOUStudyGuideBot/1.0; +https://ignoustudyguide.com)',
        accept: '*/*',
        ...(init.headers || {}),
      },
    })
  } finally {
    clearTimeout(timer)
  }
}

async function verifyPdf(candidate: SearchCandidate): Promise<SearchResult | null> {
  if (!candidate.url) return null
  let finalUrl = candidate.url
  let firstBytes: Buffer | null = null

  try {
    const head = await fetchWithTimeout(candidate.url, { method: 'HEAD' }, 7000)
    const contentType = head.headers.get('content-type') || ''
    const disposition = head.headers.get('content-disposition') || ''
    finalUrl = head.url || finalUrl
    if (head.ok && (/application\/pdf/i.test(contentType) || /\.pdf["']?/i.test(disposition))) {
      return { ...candidate, url: finalUrl, verifiedBy: 'content-type' }
    }
  } catch {
    // Many government and archive hosts block HEAD. Try a small byte request next.
  }

  try {
    const response = await fetchWithTimeout(candidate.url, { method: 'GET', headers: { range: 'bytes=0-2047' } }, 10000)
    if (!response.ok && response.status !== 206) return null
    finalUrl = response.url || finalUrl
    const buffer = Buffer.from(await response.arrayBuffer())
    firstBytes = buffer
    if (buffer.subarray(0, 1024).includes(Buffer.from('%PDF-'))) {
      return { ...candidate, url: finalUrl, verifiedBy: 'pdf-bytes' }
    }
  } catch {
    return null
  }

  return hasPdfExtension(finalUrl) && firstBytes?.length
    ? { ...candidate, url: finalUrl, verifiedBy: 'pdf-url' }
    : null
}

function formatBytes(value: string | null) {
  const bytes = Number(value || 0)
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Unknown'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

async function googleCustomSearch(query: string): Promise<{ candidates: SearchCandidate[]; warning?: string }> {
  const key = process.env.GOOGLE_SEARCH_API_KEY
  const cx = process.env.GOOGLE_SEARCH_ENGINE_ID || process.env.GOOGLE_CSE_ID
  if (!key || !cx) return { candidates: [], warning: 'Google Search API key or Search Engine ID is missing.' }

  const url = new URL('https://www.googleapis.com/customsearch/v1')
  url.searchParams.set('key', key)
  url.searchParams.set('cx', cx)
  url.searchParams.set('q', query)
  url.searchParams.set('fileType', 'pdf')
  url.searchParams.set('num', '10')

  const response = await fetchWithTimeout(url.toString(), {}, 9000)
  if (!response.ok) {
    let detail = ''
    try {
      const errorBody = await response.json()
      detail = String(errorBody.error?.message || '')
    } catch {}
    return { candidates: [], warning: `Google Custom Search failed${detail ? `: ${detail}` : ` with status ${response.status}`}.` }
  }
  const data = await response.json()
  const items = Array.isArray(data.items) ? data.items : []
  return { candidates: items.map((item: any) => ({
    title: String(item.title || 'PDF material'),
    url: String(item.link || ''),
    snippet: String(item.snippet || ''),
    mime: String(item.mime || ''),
    fileFormat: String(item.fileFormat || ''),
  })).filter((item: SearchCandidate) => item.url) }
}

async function googleHtmlSearch(query: string): Promise<SearchCandidate[]> {
  const url = new URL('https://www.google.com/search')
  url.searchParams.set('q', query)
  url.searchParams.set('num', '10')
  url.searchParams.set('hl', 'en')

  const response = await fetchWithTimeout(url.toString(), {}, 9000)
  if (!response.ok) return []
  const html = await response.text()
  const $ = cheerio.load(html)
  const candidates: SearchCandidate[] = []

  $('a').each((_, element) => {
    const href = normalizeGoogleHref($(element).attr('href') || '')
    if (!href || !hasPdfExtension(href)) return
    const block = $(element).closest('div')
    const title = ($(element).find('h3').text() || $(element).text() || 'PDF material').replace(/\s+/g, ' ').trim()
    const snippet = block.text().replace(/\s+/g, ' ').trim().slice(0, 240)
    candidates.push({ title, url: href, snippet })
  })

  return candidates
}

async function extractPdfLinksFromPage(candidate: SearchCandidate): Promise<SearchCandidate[]> {
  if (hasPdfExtension(candidate.url)) return [candidate]

  try {
    const response = await fetchWithTimeout(candidate.url, {}, 9000)
    if (!response.ok) return []
    const contentType = response.headers.get('content-type') || ''
    if (/application\/pdf/i.test(contentType)) return [candidate]
    if (!/text\/html/i.test(contentType)) return []

    const html = await response.text()
    const $ = cheerio.load(html)
    const links: SearchCandidate[] = []
    $('a[href]').each((_, element) => {
      const href = absoluteHref($(element).attr('href') || '', response.url || candidate.url)
      if (!href || !hasPdfExtension(href)) return
      const label = $(element).text().replace(/\s+/g, ' ').trim()
      links.push({
        title: label || candidate.title,
        url: href,
        snippet: candidate.snippet,
        provider: candidate.provider,
        fileFormat: 'PDF',
      })
    })
    return links.slice(0, 6)
  } catch {
    return []
  }
}

async function serperSearch(query: string): Promise<{ candidates: SearchCandidate[]; warning?: string }> {
  const key = process.env.SERPER_API_KEY
  if (!key) return { candidates: [] }

  const response = await fetchWithTimeout('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'X-API-KEY': key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ q: query, num: 10 }),
  }, 10000)

  if (!response.ok) {
    return { candidates: [], warning: `Serper search failed with status ${response.status}.` }
  }

  const data = await response.json()
  const items = [
    ...(Array.isArray(data.organic) ? data.organic : []),
    ...(Array.isArray(data.news) ? data.news : []),
  ]

  return {
    candidates: items.map((item: any) => ({
      title: String(item.title || 'PDF material'),
      url: String(item.link || ''),
      snippet: String(item.snippet || ''),
      fileFormat: /pdf/i.test(`${item.title || ''} ${item.link || ''}`) ? 'PDF' : '',
      provider: 'Serper',
    })).filter((item: SearchCandidate) => item.url),
  }
}

async function tavilySearch(query: string): Promise<{ candidates: SearchCandidate[]; warning?: string }> {
  const key = process.env.TAVILY_API_KEY
  if (!key) return { candidates: [] }

  const response = await fetchWithTimeout('https://api.tavily.com/search', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      search_depth: 'basic',
      max_results: 10,
      include_answer: false,
      include_raw_content: false,
    }),
  }, 12000)

  if (!response.ok) {
    return { candidates: [], warning: `Tavily search failed with status ${response.status}.` }
  }

  const data = await response.json()
  const items = Array.isArray(data.results) ? data.results : []
  return {
    candidates: items.map((item: any) => ({
      title: String(item.title || 'PDF material'),
      url: String(item.url || ''),
      snippet: String(item.content || ''),
      fileFormat: /pdf/i.test(`${item.title || ''} ${item.url || ''}`) ? 'PDF' : '',
      provider: 'Tavily',
    })).filter((item: SearchCandidate) => item.url),
  }
}

async function braveSearch(query: string): Promise<{ candidates: SearchCandidate[]; warning?: string }> {
  const key = process.env.BRAVE_SEARCH_API_KEY
  if (!key) return { candidates: [] }

  const url = new URL('https://api.search.brave.com/res/v1/web/search')
  url.searchParams.set('q', query)
  url.searchParams.set('count', '10')

  const response = await fetchWithTimeout(url.toString(), {
    headers: {
      Accept: 'application/json',
      'X-Subscription-Token': key,
    },
  }, 10000)

  if (!response.ok) {
    return { candidates: [], warning: `Brave search failed with status ${response.status}.` }
  }

  const data = await response.json()
  const items = Array.isArray(data.web?.results) ? data.web.results : []
  return {
    candidates: items.map((item: any) => ({
      title: String(item.title || 'PDF material'),
      url: String(item.url || ''),
      snippet: String(item.description || ''),
      fileFormat: /pdf/i.test(`${item.title || ''} ${item.url || ''}`) ? 'PDF' : '',
      provider: 'Brave',
    })).filter((item: SearchCandidate) => item.url),
  }
}

async function verifyCandidates(candidates: SearchCandidate[], programme: string, courseCode: string, subject: string, language: string, year: string, requestedType: string) {
  const expandedCandidates = (
    await Promise.all(
      candidates
        .filter((candidate) => relevanceScore(candidate, programme, courseCode, requestedType) > -100)
        .slice(0, 18)
        .map((candidate) => extractPdfLinksFromPage(candidate))
    )
  ).flat()
  const uniqueCandidates = Array.from(
    new Map(expandedCandidates.map((candidate) => [candidate.url, candidate])).values()
  )
    .filter((candidate) => relevanceScore(candidate, programme, courseCode, requestedType) > -50)
    .sort((a, b) => relevanceScore(b, programme, courseCode, requestedType) - relevanceScore(a, programme, courseCode, requestedType))
    .slice(0, 12)

  const verified = []
  for (const candidate of uniqueCandidates) {
    const pdf = await verifyPdf(candidate)
    if (!pdf) continue
    if (relevanceScore(pdf, programme, courseCode, requestedType) < 0) continue
    let size = 'Unknown'
    try {
      const head = await fetchWithTimeout(candidate.url, { method: 'HEAD' }, 5000)
      size = formatBytes(head.headers.get('content-length'))
    } catch {}

    const combined = `${pdf.title} ${pdf.snippet} ${pdf.url}`
    verified.push({
      id: `google-${Date.now()}-${verified.length}`,
      title: cleanTitle(pdf.title.replace(/\s+-\s+Google Search$/i, '')),
      source: sourceFromUrl(pdf.url),
      url: pdf.url,
      programme: programme || 'IGNOU',
      courseCode: normalizeCourseCode(courseCode || detectCourseCode(combined)) || 'Pending',
      subject: inferSubject(pdf.title, subject),
      type: inferContentType(combined),
      pages: 0,
      size,
      language,
      year: year || new Date().getFullYear().toString(),
      paragraph: pdf.snippet || `Verified PDF result from ${sourceFromUrl(pdf.url)}.`,
      status: 'new',
      verifiedBy: pdf.verifiedBy,
      provider: pdf.provider || 'Google',
    })
  }

  return { verified, candidateCount: uniqueCandidates.length }
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 401 })
  }

  const body = await request.json()
  const keyword = String(body.keyword || '').trim()
  const programme = String(body.programme || '').trim().toUpperCase()
  const courseCode = normalizeCourseCode(String(body.courseCode || detectCourseCode(keyword)).trim())
  const subject = String(body.subject || '').trim()
  const contentType = String(body.contentType || 'Notes').trim()
  const language = String(body.language || 'English').trim()
  const year = String(body.year || '').trim()

  const baseQuery = [
    'filetype:pdf',
    'IGNOU',
    keyword,
    programme,
    courseCode,
    subject,
    contentType,
    year,
  ].filter(Boolean).join(' ')
  const focusedTerms = [keyword, programme, courseCode, subject, contentType, year].filter(Boolean).join(' ')
  const queries = Array.from(new Set([
    baseQuery,
    courseCode ? `filetype:pdf IGNOU ${courseCode}` : '',
    courseCode ? `site:egyankosh.ac.in ${courseCode} filetype:pdf` : `site:egyankosh.ac.in IGNOU ${focusedTerms} filetype:pdf`,
    courseCode ? `site:webservices.ignou.ac.in ${courseCode} filetype:pdf` : `site:webservices.ignou.ac.in IGNOU ${focusedTerms} filetype:pdf`,
    courseCode ? `site:ignou.ac.in ${courseCode} filetype:pdf` : `site:ignou.ac.in IGNOU ${focusedTerms} filetype:pdf`,
  ].filter(Boolean)))

  const providers: SearchProvider[] = [
    {
      id: 'google',
      label: 'Google Custom Search',
      enabled: Boolean(process.env.GOOGLE_SEARCH_API_KEY && (process.env.GOOGLE_SEARCH_ENGINE_ID || process.env.GOOGLE_CSE_ID)),
      search: (items) => Promise.all(items.map((item) => googleCustomSearch(item))),
    },
    {
      id: 'serper',
      label: 'Serper',
      enabled: Boolean(process.env.SERPER_API_KEY),
      search: (items) => Promise.all(items.map((item) => serperSearch(item))),
    },
    {
      id: 'tavily',
      label: 'Tavily',
      enabled: Boolean(process.env.TAVILY_API_KEY),
      search: (items) => Promise.all(items.map((item) => tavilySearch(item))),
    },
    {
      id: 'brave',
      label: 'Brave',
      enabled: Boolean(process.env.BRAVE_SEARCH_API_KEY),
      search: (items) => Promise.all(items.map((item) => braveSearch(item))),
    },
    {
      id: 'googleHtml',
      label: 'Google HTML fallback',
      enabled: true,
      search: async (_items, item) => [{ candidates: await googleHtmlSearch(item) }],
    },
  ]

  const warnings: string[] = []
  const attempts: Array<{ provider: string; enabled: boolean; candidates: number; results: number }> = []
  let verified: Awaited<ReturnType<typeof verifyCandidates>>['verified'] = []
  let usedProvider = ''

  for (const provider of providers) {
    if (!provider.enabled) {
      attempts.push({ provider: provider.label, enabled: false, candidates: 0, results: 0 })
      continue
    }

    const searches = await provider.search(queries, baseQuery)
    const providerWarnings = searches.map((item) => item.warning).filter(Boolean) as string[]
    warnings.push(...providerWarnings)
    const providerCandidates = searches.flatMap((item) => item.candidates)
    const checked = await verifyCandidates(providerCandidates, programme, courseCode, subject, language, year, contentType)
    attempts.push({
      provider: provider.label,
      enabled: true,
      candidates: checked.candidateCount,
      results: checked.verified.length,
    })

    if (checked.verified.length > 0) {
      verified = checked.verified.map((item) => ({ ...item, provider: item.provider || provider.label }))
      usedProvider = provider.label
      break
    }
  }

  const cleanWarnings = Array.from(new Set(warnings))
  if (verified.length === 0 && cleanWarnings.length === 0) {
    warnings.push('No PDF candidates were returned. Add SERPER_API_KEY, TAVILY_API_KEY, BRAVE_SEARCH_API_KEY, or fix Google Custom Search access.')
  }

  return NextResponse.json({
    query: baseQuery,
    queries,
    results: verified,
    warnings: Array.from(new Set(warnings)),
    usedProvider,
    attempts,
    providers: {
      google: Boolean(process.env.GOOGLE_SEARCH_API_KEY && (process.env.GOOGLE_SEARCH_ENGINE_ID || process.env.GOOGLE_CSE_ID)),
      serper: Boolean(process.env.SERPER_API_KEY),
      tavily: Boolean(process.env.TAVILY_API_KEY),
      brave: Boolean(process.env.BRAVE_SEARCH_API_KEY),
    },
  })
}
