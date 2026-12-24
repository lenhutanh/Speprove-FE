import { PRICING_TYPE, PRICING_TYPE_LABEL } from './pricing.constants'
import type { PricingRule, PricingType } from './pricing.type'

export const findPoints = (
  rules: readonly PricingRule[] | undefined,
  type: PricingType,
  part: number | null,
): number | undefined =>
  rules?.find((rule) => rule.type === type && rule.part === part)?.points

const TYPE_ORDER: PricingType[] = [PRICING_TYPE.PRACTICE, PRICING_TYPE.MOCK]

/** Practice before mock tests, and the whole test after its parts. */
export const sortRules = (rules: readonly PricingRule[]) =>
  [...rules].sort(
    (a, b) =>
      TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) ||
      (a.part ?? Infinity) - (b.part ?? Infinity),
  )

export const nameRule = ({ type, part }: Pick<PricingRule, 'type' | 'part'>) =>
  `${PRICING_TYPE_LABEL[type]} ${part === null ? 'cả bài' : `Part ${part}`}`
