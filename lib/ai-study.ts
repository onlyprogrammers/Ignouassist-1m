import { getAIClient } from "@/lib/ai"

export type AIStudyTask =
  | "notes"
  | "paper-solve"
  | "pdf-brief"
  | "explain"
  | "mcq"
  | "flashcards"
  | "study-plan"
  | "important-questions"
  | "translate"

export type AIStudyRequest = {
  task?: AIStudyTask
  program?: string
  semester?: string
  courseCode?: string
  courseName?: string
  topic?: string
  question?: string
  content?: string
  paperText?: string
  pdfText?: string
  language?: "English" | "Hindi" | string
  tone?: "simple" | "detailed" | "exam-focused" | "quick-revision" | string
  count?: number
  wordLimit?: number
  examDate?: string
  studyHoursPerDay?: number
}

export type AIStudyResponse = {
  task: AIStudyTask
  title: string
  content: string
  provider: string
  model: string
  generatedAt: string
}

const TASK_TITLES: Record<AIStudyTask, string> = {
  notes: "Study Notes",
  "paper-solve": "Solved Question Paper",
  "pdf-brief": "PDF Brief",
  explain: "Topic Explanation",
  mcq: "Practice MCQs",
  flashcards: "Flashcards",
  "study-plan": "Study Plan",
  "important-questions": "Important Questions",
  translate: "Translation",
}

function clean(value?: string) {
  return value?.trim() || ""
}

function truncate(value: string, maxLength = 15000) {
  return value.length > maxLength ? `${value.slice(0, maxLength)}\n\n[Content truncated for AI limit]` : value
}

function contextBlock(input: AIStudyRequest) {
  return [
    clean(input.program) ? `Program: ${clean(input.program)}` : "",
    clean(input.semester) ? `Semester: ${clean(input.semester)}` : "",
    clean(input.courseCode) ? `Course Code: ${clean(input.courseCode).toUpperCase()}` : "",
    clean(input.courseName) ? `Course Name: ${clean(input.courseName)}` : "",
    clean(input.language) ? `Language: ${clean(input.language)}` : "Language: English",
    clean(input.tone) ? `Style: ${clean(input.tone)}` : "Style: exam-focused",
  ]
    .filter(Boolean)
    .join("\n")
}

function sourceText(input: AIStudyRequest) {
  return truncate(clean(input.paperText) || clean(input.pdfText) || clean(input.content))
}

export function buildAIStudyPrompt(task: AIStudyTask, input: AIStudyRequest) {
  const context = contextBlock(input)
  const text = sourceText(input)
  const topic = clean(input.topic) || clean(input.question) || "the given IGNOU topic"
  const wordLimit = input.wordLimit || 900
  const count = input.count || 10

  const base = `You are an expert IGNOU faculty member and exam mentor.
Create accurate, student-friendly, exam-oriented content.
Use clear headings, short paragraphs, bullets, and practical examples.
Do not invent official facts, dates, marks, or course rules. If information is missing, say what is needed.

${context}
`

  switch (task) {
    case "notes":
      return `${base}
Task: Create IGNOU study notes for "${topic}".

Required format:
# Learning Outcomes
# Definition
# Simple Explanation
# Unit-wise Notes
# Important Terms
# Examples
# Previous Year Question Angle
# Quick Revision Points
# Exam Tips

Target length: around ${wordLimit} words.`

    case "paper-solve":
      return `${base}
Task: Solve or explain this IGNOU question paper/content.

Question Paper Text:
${text || "[No paper text provided]"}

Required format for each question:
# Question
# What the question is asking
# Answer Outline
# Full Answer
# Key Points
# Diagrams or Tables if useful
# Common Mistakes
# Marks-focused Tips

If the paper text is incomplete, solve the visible questions and list missing parts clearly.`

    case "pdf-brief":
      return `${base}
Task: Create a brief from this PDF or study material text.

PDF/Text Content:
${text || "[No PDF text provided]"}

Required format:
# One Paragraph Brief
# Main Topics
# Key Definitions
# Important Questions
# 10-Minute Revision Sheet
# What to Study First

Keep it concise and useful for last-minute revision.`

    case "explain":
      return `${base}
Task: Explain "${topic}" for an IGNOU student.

Reference text if provided:
${text || "[No extra reference text provided]"}

Required format:
# Question
# Definition
# Explanation
# Step-by-step
# Example
# Key Points
# Important Terms
# Memory Trick
# Previous Year Question Angle
# Exam Tips
# Conclusion`

    case "mcq":
      return `${base}
Task: Generate ${count} MCQs for "${topic}".

Reference text if provided:
${text || "[No extra reference text provided]"}

Required format:
Use this exact plain-text format for every MCQ:
Question 1: [question text]
A) [option]
B) [option]
C) [option]
D) [option]
Answer: [A/B/C/D]
Difficulty: [Easy/Medium/Hard]

Please provide only questions, options, correct answer, and difficulty. Do not add comments, explanations, markdown tables, LaTeX, or anything else.`

    case "flashcards":
      return `${base}
Task: Generate ${count} flashcards for "${topic}".

Reference text if provided:
${text || "[No extra reference text provided]"}

Required format:
Front: short question or term
Back: simple answer, example, and exam hint`

    case "study-plan":
      return `${base}
Task: Create a study planner.

Exam Date: ${clean(input.examDate) || "Not provided"}
Available Study Hours Per Day: ${input.studyHoursPerDay || "Not provided"}
Topic/Course: ${topic}

Required format:
# Daily Schedule
# Weekly Plan
# Revision Plan
# Mock Test Days
# Weak Topic Recovery
# Progress Tracker`

    case "important-questions":
      return `${base}
Task: Generate ${count} important IGNOU exam questions for "${topic}".

Reference text if provided:
${text || "[No extra reference text provided]"}

Required format:
# Very Important Questions
# Short Answer Questions
# Long Answer Questions
# Repeated Question Patterns
# Topics to Revise First`

    case "translate":
      return `${base}
Task: Translate and simplify the following content into ${clean(input.language) || "Hindi"}.

Content:
${text || topic}

Keep academic meaning intact. Add a short glossary of important terms.`
  }
}

export async function runAIStudyTask(task: AIStudyTask, input: AIStudyRequest): Promise<AIStudyResponse> {
  const prompt = buildAIStudyPrompt(task, input)
  const client = getAIClient()
  const result = await client.generate(prompt, {
    temperature: task === "mcq" || task === "flashcards" ? 0.45 : 0.25,
    maxTokens: task === "paper-solve" ? 4096 : 2200,
    systemPrompt: "You are an IGNOU-focused AI study assistant. Return polished Markdown.",
  })

  return {
    task,
    title: TASK_TITLES[task],
    content: result.content,
    provider: result.provider,
    model: result.model,
    generatedAt: new Date().toISOString(),
  }
}

export function parseAIStudyTask(value: string): AIStudyTask | null {
  const normalized = value.trim().toLowerCase()
  if (normalized in TASK_TITLES) {
    return normalized as AIStudyTask
  }
  return null
}
