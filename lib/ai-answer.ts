import { getAIClient } from '@/lib/ai'
import { QueryValue, query, queryOptional } from '@/lib/db'
import { createTextEmbedding } from '@/lib/embeddings'
import type { AIAnswerResponse, AIChunk } from '@/types/ai'

const DEFAULT_CHUNK_LIMIT = 5
const CACHE_TTL_HOURS = Number(process.env.AI_CACHE_TTL_HOURS || 168)

type KnowledgeChunkRow = {
  id: string
  source_type: string
  source_id: string | null
  title: string | null
  content: string
  page: number | null
  metadata: Record<string, unknown> | null
}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

function normalizeCourseCode(value?: string) {
  return (value || '').trim().toUpperCase()
}

export async function getCachedAIAnswer(question: string, courseCode?: string) {
  const normalizedQuestion = normalizeText(question)
  const normalizedCourseCode = normalizeCourseCode(courseCode)
  const params = [normalizedQuestion, normalizedCourseCode]
  const whereCourseCode = 'course_code = $2'

  const result = await queryOptional<{
    response: string
    provider: string
    model: string
    source_ids: string[]
  }>(
    `select response, provider, model, source_ids
     from ai_cache
     where query = $1
       and ${whereCourseCode}
       and expires_at > now()
     limit 1`,
    params
  )

  if (!result || result.rows.length === 0) {
    return null
  }

  const row = result.rows[0]
  return {
    answer: row.response,
    provider: row.provider,
    model: row.model,
    sourceIds: row.source_ids ?? [],
  }
}

export async function saveAIAnswerCache(
  question: string,
  courseCode: string | undefined,
  responseText: string,
  provider: string,
  model: string,
  sourceIds: string[] = [],
  ttlHours = CACHE_TTL_HOURS
) {
  const normalizedQuestion = normalizeText(question)
  const normalizedCourseCode = normalizeCourseCode(courseCode)

  await query(
    `insert into ai_cache (query, course_code, response, provider, model, source_ids, expires_at, created_at, updated_at)
     values ($1, $2, $3, $4, $5, $6, now() + ($7::text || ' hours')::interval, now(), now())
     on conflict (query, course_code)
     do update set response = excluded.response,
                   provider = excluded.provider,
                   model = excluded.model,
                   source_ids = excluded.source_ids,
                   expires_at = excluded.expires_at,
                   updated_at = now()`,
    [normalizedQuestion, normalizedCourseCode, responseText, provider, model, sourceIds, ttlHours]
  )
}

export async function getRelevantChunks(
  question: string,
  courseCode?: string,
  limit = DEFAULT_CHUNK_LIMIT,
  sourceType?: string
): Promise<AIChunk[]> {
  const embedding = await createTextEmbedding(normalizeText(question))
  if (!embedding.length) {
    return []
  }

  const params: QueryValue[] = [embedding]
  const conditions = [
    'embedding is not null',
    `verification_status = 'verified'`,
    `publication_status = 'published'`,
  ]
  const normalizedCourseCode = normalizeCourseCode(courseCode)

  if (normalizedCourseCode) {
    params.push(normalizedCourseCode)
    conditions.push(`upper(coalesce(course_code, '')) = $${params.length}`)
  }
  if (sourceType) {
    params.push(sourceType)
    conditions.push(`source_type = $${params.length}`)
  }

  const safeLimit = Math.min(Math.max(Number(limit) || DEFAULT_CHUNK_LIMIT, 1), 10)
  params.push(safeLimit)
  const queryText = `
    select id, source_type, source_id, title, content, page, metadata
    from knowledge_chunks
    where ${conditions.join(' and ')}
    order by embedding <-> $1::vector
    limit $${params.length}
  `

  const result = await queryOptional<KnowledgeChunkRow>(queryText, params)

  if (!result) {
    return []
  }

  return result.rows.map((row) => ({
    id: row.id as string,
    sourceType: row.source_type as string,
    sourceId: row.source_id as string | null,
    title: row.title as string | null,
    content: row.content as string,
    page: row.page as number | null,
    metadata: (row.metadata as Record<string, unknown>) ?? {},
  }))
}

function buildAnswerPrompt(question: string, courseCode: string | undefined, chunks: AIChunk[]) {
  const courseSection = courseCode ? `Course Code: ${courseCode}\n` : ''
  const sourceSection = chunks.length
    ? chunks
        .map((chunk, index) => {
          const sourceLabel = chunk.title ? `${chunk.title}` : `Source ${index + 1}`
          const pageLabel = chunk.page ? ` (page ${chunk.page})` : ''
          return `### ${sourceLabel}${pageLabel}\n${chunk.content.trim()}`
        })
        .join('\n\n')
    : 'No supporting reference chunks were matched for this question.'

  return `You are an IGNOU faculty member.
Answer only from the provided study material.
Use simple English suitable for IGNOU students.

${courseSection}
Question: ${question}

Reference Material:
${sourceSection}

Format your answer with the following sections:
# Definition
# Explanation
# Example
# Key Points
# Previous Year Questions
# Exam Tips
# Conclusion

Do not invent information or fill gaps from general knowledge. If the source material is insufficient, say so plainly.`
}

export async function generateAIAnswer(
  question: string,
  courseCode?: string,
  maxChunks = DEFAULT_CHUNK_LIMIT,
  sourceType?: string
): Promise<AIAnswerResponse> {
  const chunks = await getRelevantChunks(question, courseCode, maxChunks, sourceType)
  if (chunks.length === 0) {
    const courseLabel = normalizeCourseCode(courseCode)
    return {
      answer: `I do not yet have enough verified study material${courseLabel ? ` for ${courseLabel}` : ''} to answer this reliably. Please try another verified course resource or ask your educator to add a source.`,
      provider: 'source-gate',
      model: 'none',
      chunks: [],
      cached: false,
    }
  }

  const cached = await getCachedAIAnswer(question, courseCode)
  if (cached && cached.sourceIds.length > 0) {
    const activeSourceIds = new Set(chunks.map((chunk) => chunk.id))
    if (cached.sourceIds.every((sourceId) => activeSourceIds.has(sourceId))) {
      return {
        answer: cached.answer,
        provider: cached.provider,
        model: cached.model,
        chunks,
        cached: true,
      }
    }
  }

  const client = getAIClient()
  const prompt = buildAnswerPrompt(question, courseCode, chunks)

  const result = await client.generate(prompt, {
    temperature: 0.2,
    maxTokens: 1600,
    systemPrompt: 'You are an IGNOU faculty creating clear, exam-oriented answers from study material.',
  })

  await saveAIAnswerCache(
    question,
    courseCode,
    result.content,
    result.provider,
    result.model,
    chunks.map((chunk) => chunk.id)
  )

  return {
    answer: result.content,
    provider: result.provider,
    model: result.model,
    chunks,
    cached: false,
  }
}
