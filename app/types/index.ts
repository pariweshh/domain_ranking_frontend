/**
 * types/index.ts - Shared TypeScript Types
 */

export interface DomainRankResponse {
  domain: string
  rank: number | null
}

export interface RankedDomain {
  rank: number
  domain: string
}

export interface HealthResponse {
  status: string
  timestamp: string
}

export interface ApiError {
  statusCode: number
  message: string | string[]
  error?: string
}
