import { GoogleGenerativeAI } from '@google/generative-ai'

export const AI_PROVIDERS = ['gemini', 'openrouter', 'groq', 'ollama'] as const
export type AIProvider = (typeof AI_PROVIDERS)[number]

export interface AIGenerationOptions {
  model?: string
  temperature?: number
  maxTokens?: number
  systemPrompt?: string
}

export interface AIResponse {
  content: string
  provider: AIProvider
  model: string
  tokensUsed?: number
}

type GeminiModelInfo = {
  name?: string
  supportedGenerationMethods?: string[]
}

class AIClient {
  private provider: AIProvider
  private apiKey: string
  private geminiClient?: GoogleGenerativeAI

  constructor() {
    const provider = ((process.env.AI_PROVIDER as string) || 'gemini').toLowerCase()
    if (!AI_PROVIDERS.includes(provider as AIProvider)) {
      throw new Error(`Unknown AI provider: ${provider}. Supported providers: ${AI_PROVIDERS.join(', ')}`)
    }

    this.provider = provider as AIProvider
    this.apiKey = this.resolveApiKey(this.provider)

    if (this.provider !== 'ollama' && !this.apiKey) {
      throw new Error(this.missingApiKeyMessage(this.provider))
    }

    if (this.provider === 'gemini') {
      this.geminiClient = new GoogleGenerativeAI(this.apiKey)
    }
  }

  private resolveApiKey(provider: AIProvider): string {
    switch (provider) {
      case 'gemini':
        return process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.AI_API_KEY || ''
      case 'groq':
        return process.env.GROQ_API_KEY || process.env.AI_API_KEY || ''
      case 'openrouter':
        return process.env.OPENROUTER_API_KEY || process.env.AI_API_KEY || ''
      case 'ollama':
        return ''
      default:
        return process.env.AI_API_KEY || ''
    }
  }

  private missingApiKeyMessage(provider: AIProvider): string {
    const providerVars: Record<Exclude<AIProvider, 'ollama'>, string> = {
      gemini: 'GEMINI_API_KEY, GOOGLE_API_KEY, GOOGLE_GENERATIVE_AI_API_KEY, or AI_API_KEY',
      groq: 'GROQ_API_KEY or AI_API_KEY',
      openrouter: 'OPENROUTER_API_KEY or AI_API_KEY',
    }

    return `${providerVars[provider as Exclude<AIProvider, 'ollama'>] || 'AI_API_KEY'} not configured for provider: ${provider}`
  }

  async generate(prompt: string, options: AIGenerationOptions = {}): Promise<AIResponse> {
    switch (this.provider) {
      case 'gemini':
        return this.generateWithGemini(prompt, options)
      case 'groq':
        return this.generateWithGroq(prompt, options)
      case 'openrouter':
        return this.generateWithOpenRouter(prompt, options)
      case 'ollama':
        return this.generateWithOllama(prompt, options)
      default:
        throw new Error(`Unknown AI provider: ${this.provider}`)
    }
  }

  private async generateWithGemini(prompt: string, options: AIGenerationOptions): Promise<AIResponse> {
    if (!this.geminiClient) throw new Error('Gemini client not initialized')

    const generationConfig = {
      temperature: options.temperature ?? 0.7,
      maxOutputTokens: options.maxTokens ?? 4096,
    }

    const safetySettings = [
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
    ]

    const request = {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: generationConfig as any,
      safetySettings: safetySettings as any,
    }

    const requestedModel = options.model || process.env.GEMINI_MODEL || process.env.AI_MODEL
    const candidateModels = await this.getGeminiCandidateModels(requestedModel)

    let lastError: unknown = null
    for (const candidate of candidateModels) {
      try {
        const model = this.geminiClient.getGenerativeModel({
          model: candidate,
          systemInstruction: options.systemPrompt,
        } as any)
        const response = await model.generateContent(request as any)
        const text = await response.response.text()

        if (requestedModel && candidate !== this.normalizeGeminiModelName(requestedModel)) {
          console.warn(`Gemini: fell back to model ${candidate} (requested: ${requestedModel})`)
        }

        return {
          content: text,
          provider: 'gemini',
          model: candidate,
        }
      } catch (err) {
        lastError = err
        // If this was a 404 (model not found) try the next candidate.
        // Otherwise keep trying other candidates; if all fail we'll rethrow.
        const message = err instanceof Error ? err.message : String(err)
        console.warn(`Gemini model ${candidate} failed: ${message}`)
      }
    }

    // If we get here, no candidate succeeded.
    const detail = lastError instanceof Error ? lastError.message : String(lastError || '')
    throw new Error(`Gemini generation failed after trying available generateContent models. ${detail}`)
  }

  private normalizeGeminiModelName(model: string): string {
    return model.trim().replace(/^models\//, '')
  }

  private async getGeminiCandidateModels(requestedModel?: string): Promise<string[]> {
    const staticCandidates = [
      requestedModel,
      'gemini-flash-latest',
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-1.5-flash-latest',
      'gemini-1.5-flash',
    ]
      .filter(Boolean)
      .map((model) => this.normalizeGeminiModelName(model as string))

    const discoveredModels = await this.fetchGeminiGenerateContentModels()
    return Array.from(new Set([...staticCandidates, ...discoveredModels]))
  }

  private async fetchGeminiGenerateContentModels(): Promise<string[]> {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(this.apiKey)}`)
      if (!response.ok) {
        return []
      }

      const data = await response.json()
      if (!Array.isArray(data.models)) {
        return []
      }

      return (data.models as GeminiModelInfo[])
        .filter((model) => Array.isArray(model.supportedGenerationMethods) && model.supportedGenerationMethods.includes('generateContent'))
        .map((model) => typeof model.name === 'string' ? this.normalizeGeminiModelName(model.name) : '')
        .filter(Boolean)
    } catch (error) {
      console.warn('Gemini model discovery skipped:', error)
      return []
    }
  }

  private async generateWithGroq(prompt: string, options: AIGenerationOptions): Promise<AIResponse> {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: options.model || process.env.GROQ_MODEL || process.env.AI_MODEL || 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: options.systemPrompt || 'You are a helpful educational content generator for IGNOU courses.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 4096,
      }),
    })

    const data = await response.json()
    if (!response.ok) throw new Error(`Groq API error: ${data.error?.message}`)

    return {
      content: data.choices[0]?.message?.content || '',
      provider: 'groq',
      model: options.model || process.env.GROQ_MODEL || process.env.AI_MODEL || 'llama-3.1-8b-instant',
      tokensUsed: data.usage?.total_tokens,
    }
  }

  private async generateWithOpenRouter(prompt: string, options: AIGenerationOptions): Promise<AIResponse> {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://ignoustudyguide.com',
      },
      body: JSON.stringify({
        model: options.model || process.env.OPENROUTER_MODEL || process.env.AI_MODEL || 'openai/gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: options.systemPrompt || 'You are a helpful educational content generator for IGNOU courses.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 4096,
      }),
    })

    const data = await response.json()
    if (!response.ok) throw new Error(`OpenRouter API error: ${data.error?.message}`)

    return {
      content: data.choices[0]?.message?.content || '',
      provider: 'openrouter',
      model: options.model || process.env.OPENROUTER_MODEL || process.env.AI_MODEL || 'openai/gpt-4o-mini',
      tokensUsed: data.usage?.total_tokens,
    }
  }

  private async generateWithOllama(prompt: string, options: AIGenerationOptions): Promise<AIResponse> {
    const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434'

    const response = await fetch(`${ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: options.model || process.env.OLLAMA_MODEL || process.env.AI_MODEL || 'llama3.1',
        prompt: `${options.systemPrompt || 'You are a helpful educational content generator for IGNOU courses.'}\n\n${prompt}`,
        temperature: options.temperature ?? 0.7,
        stream: false,
      }),
    })

    const data = await response.json()
    if (!response.ok) throw new Error(`Ollama API error: ${data.error}`)

    return {
      content: data.response || '',
      provider: 'ollama',
      model: options.model || process.env.OLLAMA_MODEL || process.env.AI_MODEL || 'llama3.1',
    }
  }
}

export function getAIClient(): AIClient {
  return new AIClient()
}

export async function generateAssignmentContent(
  courseCode: string,
  courseName: string,
  difficulty: 'beginner' | 'intermediate' | 'advanced'
): Promise<string> {
  const client = getAIClient()

  const prompt = `Generate a comprehensive IGNOU assignment answer for:

Course Code: ${courseCode}
Course Name: ${courseName}
Difficulty Level: ${difficulty}

Please structure the answer with:
1. **Introduction** (2-3 sentences explaining the context)
2. **Main Content** (Detailed explanation with examples, divided into logical sections with bold headings)
3. **Conclusion** (Summary of key points)
4. **References** (List at least 3 relevant sources)

Requirements:
- Use clear, academic language suitable for IGNOU students
- Provide exam-oriented answers
- Include relevant examples and case studies
- Format with proper headings and bullet points
- Length: 1500-2000 words
- Ensure 70-80% uniqueness while covering essential concepts`

  const response = await client.generate(prompt, {
    temperature: 0.7,
    maxTokens: 4096,
    systemPrompt: 'You are an expert IGNOU educator creating high-quality assignment answers.',
  })

  return response.content
}

export async function generateStudyNotes(
  courseCode: string,
  courseName: string,
  difficulty: 'beginner' | 'exam-focused' | 'quick-revision'
): Promise<string> {
  const client = getAIClient()

  const difficultyMap = {
    beginner: 'Comprehensive and easy to understand',
    'exam-focused': 'Focused on exam patterns and frequently asked topics',
    'quick-revision': 'Concise summary points for last-minute revision',
  }

  const prompt = `Generate study notes for IGNOU course:

Course Code: ${courseCode}
Course Name: ${courseName}
Type: ${difficultyMap[difficulty]}

Please structure the notes with:
1. **Learning Outcomes** (3-5 key learning points)
2. **Unit-wise Content** (Divide into logical units with subsections)
3. **Key Definitions** (Important terms and their explanations)
4. **Examples & Case Studies** (Real-world applications)
5. **MCQs** (5-10 multiple choice questions with answers)
6. **Short Questions** (3-5 short answer questions)
7. **Long Questions** (2-3 long answer questions)
8. **Quick Summary** (One-page revision notes)

Requirements:
- Use formatting with proper headings and bullet points
- Include tables and structured lists where appropriate
- Highlight important concepts
- Length: 2000-2500 words
- Suitable for exam preparation`

  const response = await client.generate(prompt, {
    temperature: 0.6,
    maxTokens: 4096,
    systemPrompt: 'You are an expert IGNOU subject matter expert creating study notes.',
  })

  return response.content
}

export async function generateBlogPost(
  topic: string,
  keywords: string[]
): Promise<{
  title: string
  slug: string
  metaDescription: string
  body: string
  faqSchema: any
}> {
  const client = getAIClient()

  const prompt = `Generate a comprehensive blog post for IGNOU students:

Topic: ${topic}
Keywords: ${keywords.join(', ')}

Please provide:
1. **SEO Title** (50-60 characters, engaging and keyword-rich)
2. **URL Slug** (lowercase, hyphen-separated)
3. **Meta Description** (150-160 characters)
4. **Blog Body** with:
   - Introduction (compelling hook)
   - 3-4 main sections with h2 headings
   - Practical tips and examples
   - Call-to-action
   - Conclusion
5. **FAQ Section** with 5-7 Q&A pairs

Requirements:
- Write for IGNOU students (intermediate level)
- Include practical, actionable advice
- Use engaging, conversational tone
- Proper formatting with headings and lists
- Length: 1500-2000 words
- Keyword density: 1-2%
- Include internal linking opportunities`

  const response = await client.generate(prompt, {
    temperature: 0.7,
    maxTokens: 4096,
    systemPrompt: 'You are a professional content writer creating SEO-optimized blog posts for IGNOU students.',
  })

  // Parse the response to extract structured data
  const lines = response.content.split('\n')
  const titleMatch = response.content.match(/\*\*SEO Title\*\*[:\s]+(.+?)(?:\n|$)/i)
  const slugMatch = response.content.match(/\*\*Slug\*\*[:\s]+(.+?)(?:\n|$)/i)
  const metaMatch = response.content.match(/\*\*Meta Description\*\*[:\s]+(.+?)(?:\n|$)/i)

  return {
    title: titleMatch?.[1]?.trim() || topic,
    slug: (slugMatch?.[1]?.trim() || topic.toLowerCase().replace(/\s+/g, '-')).replace(/[^a-z0-9-]/g, ''),
    metaDescription: metaMatch?.[1]?.trim() || `Learn about ${topic} for IGNOU students.`,
    body: response.content,
    faqSchema: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [],
    },
  }
}

export async function analyzePaperForInsights(
  paperContent: string,
  courseCode: string
): Promise<{
  importantTopics: string[]
  repeatedQuestions: string[]
  difficulty: 'Easy' | 'Medium' | 'Hard'
  suggestedStudyFocus: string[]
}> {
  const client = getAIClient()

  const prompt = `Analyze this IGNOU course paper and provide insights:

Course Code: ${courseCode}
Paper Content: ${paperContent.substring(0, 2000)}...

Please analyze and provide:
1. **Important Topics** (List 5-8 key topics covered)
2. **Repeated Questions** (Identify patterns in questions asked)
3. **Difficulty Level** (Easy/Medium/Hard)
4. **Study Focus Areas** (Topics that need more focus)

Format as JSON for easy parsing.`

  const response = await client.generate(prompt, {
    temperature: 0.5,
    maxTokens: 2048,
    systemPrompt: 'You are an expert IGNOU exam analyst. Analyze paper patterns and provide insights.',
  })

  try {
    const jsonMatch = response.content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch {
    // Fallback parsing
  }

  return {
    importantTopics: ['Topic analysis pending'],
    repeatedQuestions: [],
    difficulty: 'Medium',
    suggestedStudyFocus: [],
  }
}

export async function generateNaturalLanguageSearch(query: string): Promise<{
  type: 'course' | 'assignment' | 'note' | 'blog' | 'programme'
  keyword: string
  redirect?: string
}> {
  const client = getAIClient()

  const prompt = `Parse this user search query and extract structured data:

Query: "${query}"

Return a JSON with:
- type: one of [course, assignment, note, blog, programme]
- keyword: extracted course code or search term
- suggestion: brief suggestion

The user might say things like:
- "show bca assignments" -> type: assignment, keyword: bca
- "mcs 011 notes" -> type: note, keyword: mcs-011
- "important questions of eco 01" -> type: course, keyword: eco-01
- "latest ignou result news" -> type: blog, keyword: results

Be strict and return valid course codes.`

  const response = await client.generate(prompt, {
    temperature: 0.3,
    maxTokens: 256,
    systemPrompt: 'You are a search query parser. Extract structured data from natural language.',
  })

  try {
    const jsonMatch = response.content.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
  } catch {
    // Fallback
  }

  return {
    type: 'course',
    keyword: query.toLowerCase(),
  }
}
