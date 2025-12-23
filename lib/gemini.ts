import type { ServiceType } from "./types"

interface AIAnalysisResult {
  serviceType: ServiceType
  difficulty: "easy" | "medium" | "hard"
  estimatedTime: number
  breakdown: string
}

export async function analyzeServiceRequest(description: string): Promise<AIAnalysisResult> {
  try {
    const response = await fetch("/api/analyze-request", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ description }),
    })

    if (!response.ok) {
      throw new Error("Failed to analyze request")
    }

    return await response.json()
  } catch (error) {
    console.error("[v0] Error analyzing request:", error)
    // Return default values on error
    return {
      serviceType: "other",
      difficulty: "medium",
      estimatedTime: 2,
      breakdown: "Unable to analyze request. Using default values.",
    }
  }
}
