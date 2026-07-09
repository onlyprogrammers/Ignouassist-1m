import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

/**
 * GET /api/ai/config
 * Returns current AI provider configuration and available models
 */
export async function GET() {
  const provider = process.env.AI_PROVIDER || 'gemini'
  const hasApiKey = !!process.env.AI_API_KEY

  return NextResponse.json({
    provider,
    configured: hasApiKey,
    availableProviders: [
      {
        name: 'gemini',
        model: process.env.AI_MODEL || 'gemini-3.5-flash',
        description: 'Google Generative AI - Gemini',
        requiresKey: true,
      },
      {
        name: 'groq',
        model: 'mixtral-8x7b-32768',
        description: 'Groq Cloud - High-speed inference',
        requiresKey: true,
      },
      {
        name: 'openrouter',
        model: 'openai/gpt-4o',
        description: 'OpenRouter - Unified API',
        requiresKey: true,
      },
      {
        name: 'ollama',
        model: 'mistral',
        description: 'Ollama - Local LLM',
        requiresKey: false,
      },
    ],
    environment: {
      AI_PROVIDER: provider,
      AI_MODEL: process.env.AI_MODEL || 'gemini-3.5-flash',
      OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    },
  })
}
