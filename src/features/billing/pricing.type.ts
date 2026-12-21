import type { PRICING_TYPE } from '@/features/billing/pricing.constants'

export type PricingType = (typeof PRICING_TYPE)[keyof typeof PRICING_TYPE]

export interface PricingRule {
  id: string
  type: PricingType
  part: number | null
  points: number
}

export interface UpdatePricingPayload {
  points: number
}
