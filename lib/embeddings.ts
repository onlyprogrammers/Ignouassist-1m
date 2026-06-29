const OPENAI_EMBEDDING_URL = 'https://api.openai.com/v1/embeddings'

export async function createTextEmbedding(text: string): Promise<number[]> {
  const provider = (process.env.EMBEDDING_PROVIDER || 'openai').toLowerCase()
  const apiKey = process.env.EMBEDDING_API_KEY || process.env.OPENAI_API_KEY || process.env.AI_API_KEY

  if (!apiKey) {
    throw new Error('Missing EMBEDDING_API_KEY, OPENAI_API_KEY, or AI_API_KEY for embedding generation.')
  }

  switch (provider) {
    case 'openai':
      return await createOpenAIEmbedding(apiKey, text)
    default:
      throw new Error(`Unsupported embedding provider: ${provider}. Supported provider: openai.`)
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
    throw new Error('Embedding generation returned an unexpected response format.')
  }

  return data.data[0].embedding
}
