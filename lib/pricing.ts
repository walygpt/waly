import type { ServiceType } from "./types"

interface PricingInput {
  serviceType: ServiceType
  difficulty: "easy" | "medium" | "hard"
  estimatedTime: number
  demandMultiplier?: number
}

interface PricingOutput {
  basePrice: number
  difficultyMultiplier: number
  demandMultiplier: number
  totalPrice: number
  platformFee: number
  providerEarnings: number
}

// Base prices for each service type (in EGP)
const BASE_PRICES: Record<ServiceType, number> = {
  plumber: 150,
  electrician: 180,
  carpenter: 200,
  technician: 160,
  maintenance: 140,
  other: 150,
}

// Difficulty multipliers
const DIFFICULTY_MULTIPLIERS = {
  easy: 1.0,
  medium: 1.5,
  hard: 2.0,
}

const PLATFORM_COMMISSION = 0.25 // 25% commission

export function calculatePricing(input: PricingInput): PricingOutput {
  const basePrice = BASE_PRICES[input.serviceType] || BASE_PRICES.other
  const difficultyMultiplier = DIFFICULTY_MULTIPLIERS[input.difficulty]
  const demandMultiplier = input.demandMultiplier || 1.0

  // Calculate time-based adjustment (add 50 EGP per estimated hour beyond first hour)
  const timeAdjustment = Math.max(0, input.estimatedTime - 1) * 50

  const totalPrice = Math.round(basePrice * difficultyMultiplier * demandMultiplier + timeAdjustment)
  const platformFee = Math.round(totalPrice * PLATFORM_COMMISSION)
  const providerEarnings = totalPrice - platformFee

  return {
    basePrice,
    difficultyMultiplier,
    demandMultiplier,
    totalPrice,
    platformFee,
    providerEarnings,
  }
}
