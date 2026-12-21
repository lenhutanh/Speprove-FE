import type { PricingRule, PricingType } from './pricing.type'

export const findPoints = (
  rules: readonly PricingRule[] | undefined,
  type: PricingType,
  part: number | null,
): number | undefined =>
  rules?.find((rule) => rule.type === type && rule.part === part)?.points

export const rulesOfType = (
  rules: readonly PricingRule[] | undefined,
  type: PricingType,
) => (rules ?? []).filter((rule) => rule.type === type)

export const pricingPartLabel = (part: number | null) =>
  part === null ? 'Cả bài' : `Part ${part}`
