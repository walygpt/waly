export type UserRole = "customer" | "provider" | "admin"

export type ServiceType = "plumber" | "electrician" | "carpenter" | "technician"

export type JobStatus = "pending" | "accepted" | "on_the_way" | "arrived" | "in_progress" | "completed" | "cancelled"

export type PaymentStatus = "pending" | "held" | "completed" | "refunded"

export interface User {
  id: string
  email: string
  name: string
  phone: string
  role: UserRole
  createdAt: Date
  verified?: boolean
  photoURL?: string
  rating?: number
  totalJobs?: number
}

export interface Provider extends User {
  role: "provider"
  serviceCategories: ServiceType[]
  verified: boolean
  availabilityStatus: "available" | "busy" | "offline"
  earnings: number
}

export interface ServiceRequest {
  id: string
  customerId: string
  providerId?: string
  serviceType: ServiceType
  description: string
  aiAnalysis?: {
    serviceType: ServiceType
    difficulty: "easy" | "medium" | "hard"
    estimatedTime: number
    breakdown: string
  }
  pricing: {
    basePrice: number
    difficultyMultiplier: number
    demandMultiplier: number
    totalPrice: number
    platformFee: number
    providerEarnings: number
  }
  status: JobStatus
  paymentStatus: PaymentStatus
  location: {
    address: string
    coordinates?: {
      lat: number
      lng: number
    }
  }
  customerRating?: number
  customerReview?: string
  createdAt: Date
  updatedAt: Date
}

export interface ChatMessage {
  id: string
  requestId: string
  senderId: string
  senderRole: UserRole
  message: string
  imageUrl?: string
  timestamp: Date
  read: boolean
}
