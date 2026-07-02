import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

const providerConfigs = [
  {
    name: 'gemini',
    model: process.env.GEMINI_MODEL || process.env.AI_MODEL || 'gemini-flash-latest',
    description: 'Google Generative AI - Gemini',
    configured: Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.AI_API_KEY),
    requiredEnv: ['GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_GENERATIVE_AI_API_KEY', 'AI_API_KEY'],
  },
  {
    name: 'groq',
    model: process.env.GROQ_MODEL || process.env.AI_MODEL || 'llama-3.1-8b-instant',
    description: 'Groq Cloud - OpenAI-compatible chat completions',
    configured: Boolean(process.env.GROQ_API_KEY || process.env.AI_API_KEY),
    requiredEnv: ['GROQ_API_KEY', 'AI_API_KEY'],
  },
  {
    name: 'openrouter',
    model: process.env.OPENROUTER_MODEL || process.env.AI_MODEL || 'openai/gpt-4o-mini',
    description: 'OpenRouter - Unified OpenAI-compatible API',
    configured: Boolean(process.env.OPENROUTER_API_KEY || process.env.AI_API_KEY),
    requiredEnv: ['OPENROUTER_API_KEY', 'AI_API_KEY'],
  },
  {
    name: 'ollama',
    model: process.env.OLLAMA_MODEL || process.env.AI_MODEL || 'llama3.1',
    description: 'Ollama - Local LLM, no API key required',
    configured: true,
    requiredEnv: [],
  },
]

/**
 * GET /api/ai/config
 * Returns current AI provider configuration and available models.
 */
export async function GET() {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase()
  const selectedProvider = providerConfigs.find((config) => config.name === provider)

  return NextResponse.json({
    provider,
    configured: Boolean(selectedProvider?.configured),
    model: selectedProvider?.model,
    availableProviders: providerConfigs,
    environment: {
      AI_PROVIDER: provider,
      AI_MODEL: process.env.AI_MODEL || null,
      OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    },
  })
}
