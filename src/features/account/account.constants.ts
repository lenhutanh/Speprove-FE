export const ACCOUNT_STATUS = {
  ACTIVE: 'ACTIVE',
  LOCKED: 'LOCKED',
} as const

export type AccountStatusType =
  (typeof ACCOUNT_STATUS)[keyof typeof ACCOUNT_STATUS]

export const ACCOUNT_LIMITS = {
  FULL_NAME_MIN: 1,
  FULL_NAME_MAX: 56,
} as const

export const PHONE_PATTERN = /^\+?\d{8,15}$/

export const ACCOUNT_TAB_KEYS = [
  'profile',
  'change-password',
  'set-password',
  'voice-setting',
  'mock-test-history',
  'mic-setting',
  'credit-log',
  'notifications',
] as const

export type AccountTabKey = (typeof ACCOUNT_TAB_KEYS)[number]
