export interface AIAnswerRequest {
  question: string
  courseCode?: string
  sourceType?: string
  maxChunks?: number
}

export interface AIChunk {
  id: string
  sourceType: string
  sourceId: string | null
  title: string | null
  content: string
  page: number | null
  metadata: Record<string, unknown>
}

export interface AIAnswerResponse {
  answer: string
  provider: string
  model: string
  chunks: AIChunk[]
  cached: boolean
}
