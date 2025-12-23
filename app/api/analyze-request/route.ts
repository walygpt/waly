import { NextResponse } from "next/server"
import type { ServiceType } from "@/lib/types"

interface AIAnalysisResult {
  serviceType: ServiceType
  difficulty: "easy" | "medium" | "hard"
  estimatedTime: number
  breakdown: string
}

const MAX_RETRIES = 1

async function callGemini(description: string, apiKey: string): Promise<AIAnalysisResult> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are an expert home services analyzer. Analyze this service request and return ONLY a valid JSON object with these exact fields:
- serviceType: one of "plumber", "electrician", "carpenter", or "technician"
- difficulty: one of "easy", "medium", or "hard"
- estimatedTime: number of hours (as a number, e.g., 2 or 3.5)
- breakdown: a brief explanation (1-2 sentences)

Service request: "${description}"

Return ONLY the JSON object, no other text.`,
              },
            ],
          },
        ],
      }),
    },
  )

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.statusText}`)
  }

  const data = await response.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) {
    throw new Error("No response from Gemini")
  }

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error("No valid JSON in response")
  }

  const result: AIAnalysisResult = JSON.parse(jsonMatch[0])

  // Basic validation to ensure the result is usable
  if (!result.serviceType || !result.difficulty || !result.estimatedTime) {
    throw new Error("Invalid structure in AI response")
  }

  return result
}

export async function POST(request: Request) {
  try {
    const { description } = await request.json()

    if (!description) {
      return NextResponse.json({ error: "Description is required" }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      console.error("[v0] GEMINI_API_KEY not found")
      return NextResponse.json(
        { error: "AI service is unavailable due to missing API key." },
        { status: 503 },
      )
    }

    let result: AIAnalysisResult | null = null
    let lastError: Error | null = null

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        result = await callGemini(description, apiKey)
        break // Success, exit loop
      } catch (error) {
        lastError = error as Error
        console.warn(`[v0] AI analysis attempt ${attempt + 1} failed: ${lastError.message}`)
        if (attempt < MAX_RETRIES) {
          // Wait a bit before retrying
          await new Promise((resolve) => setTimeout(resolve, 1000))
        }
      }
    }

    if (result) {
      return NextResponse.json(result)
    } else {
      // Final failure after all retries
      console.error("[v0] AI analysis failed after all retries. Last error:", lastError)
      return NextResponse.json(
        { error: "AI analysis failed after multiple attempts. Please ask the user for clarifying information." },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("[v0] Unhandled error in analyze-request API:", error)
    return NextResponse.json(
      { error: "An unexpected server error occurred during AI analysis." },
      { status: 500 },
    )
  }
}
