export const CREDIT_PACKAGE_STATUS = {
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const

export const CREDIT_PACKAGE_LIMITS = {
  AMOUNT_MIN: 1000,
  AMOUNT_MAX: 10_000_000,
  AMOUNT_STEP: 100,
  BONUS_PERCENT_MAX: 100,
} as const

/** What one credit costs, the same number as in the backend */
export const VND_PER_CREDIT = 100
