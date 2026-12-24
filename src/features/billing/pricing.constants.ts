export const PRICING_TYPE = {
  PRACTICE: 'PRACTICE',
  MOCK: 'MOCK',
} as const

export const PRICING_TYPE_LABEL = {
  PRACTICE: 'Luyện tập',
  MOCK: 'Mock test',
} as const

export const PRICING_LIMITS = {
  POINTS_MIN: 1,
  POINTS_MAX: 1000,
} as const

/** What a new account gets, the same number as in the backend */
export const WELCOME_CREDITS = 100
