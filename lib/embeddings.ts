const OPENAI_EMBEDDING_URL = 'https://api.openai.com/v1/embeddings'
const GEMINI_EMBEDDING_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

type EmbeddingProvider = 'openai' | 'gemini'

function getEmbeddingProvider(): EmbeddingProvider {
  const configured = process.env.EMBEDDING_PROVIDER?.toLowerCase()
  if (configured === 'openai' || configured === 'gemini') return configured

  return process.env.AI_PROVIDER?.toLowerCase() === 'gemini' ? 'gemini' : 'openai'
}

export async function createTextEmbedding(text: string): Promise<number[]> {
  const provider = getEmbeddingProvider()

  switch (provider) {
    case 'openai': {
      const apiKey = process.env.EMBEDDING_API_KEY || process.env.OPENAI_API_KEY
      if (!apiKey) {
        throw new Error('Missing EMBEDDING_API_KEY or OPENAI_API_KEY for OpenAI embedding generation.')
      }
      return await createOpenAIEmbedding(apiKey, text)
    }
    case 'gemini': {
      const apiKey =
        process.env.GEMINI_EMBEDDING_API_KEY ||
        process.env.GEMINI_API_KEY ||
        process.env.GOOGLE_API_KEY ||
        process.env.AI_API_KEY
      if (!apiKey) {
        throw new Error('Missing GEMINI_EMBEDDING_API_KEY, GEMINI_API_KEY, GOOGLE_API_KEY, or AI_API_KEY for Gemini embedding generation.')
      }
      return await createGeminiEmbedding(apiKey, text)
    }
    default:
      throw new Error(`Unsupported embedding provider: ${provider}. Supported providers: openai, gemini.`)
  }
}

async function createOpenAIEmbedding(apiKey: string, text: string): Promise<number[]> {
  const model = process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-large'

  const response = await fetch(OPENAI_EMBEDDING_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      input: text,
    }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(`Embedding generation failed: ${data.error?.message || response.statusText}`)
  }

  if (!data?.data?.[0]?.embedding || !Array.isArray(data.data[0].embedding)) {
    throw new Error('Embedding generation returned an unexpected OpenAI response format.')
  }

  return data.data[0].embedding
}

async function createGeminiEmbedding(apiKey: string, text: string): Promise<number[]> {
  const model = process.env.GEMINI_EMBEDDING_MODEL || process.env.EMBEDDING_MODEL || 'gemini-embedding-2'
  const dimensions = parseInt(process.env.EMBEDDING_DIMENSIONS || '1536', 10)

  const response = await fetch(`${GEMINI_EMBEDDING_API_BASE}/${model}:embedContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      content: {
        parts: [{ text: `task: search result | query: ${text}` }],
      },
      output_dimensionality: dimensions,
    }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(`Gemini embedding generation failed: ${data.error?.message || response.statusText}`)
  }

  const embedding = data?.embedding?.values || data?.embeddings?.[0]?.values
  if (!embedding || !Array.isArray(embedding)) {
    throw new Error('Gemini embedding generation returned an unexpected response format.')
  }

  return embedding
}
