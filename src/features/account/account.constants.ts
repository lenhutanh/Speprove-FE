export const ACCOUNT_STATUS = {
  ACTIVE: 'ACTIVE',
  LOCKED: 'LOCKED',
} as const

export type AccountStatusType =
  (typeof ACCOUNT_STATUS)[keyof typeof ACCOUNT_STATUS]

export const ACCOUNT_LIMITS = {
  FULL_NAME_MIN: 1,
  FULL_NAME_MAX: 56,
  TARGET_BAND_MIN: 4,
  TARGET_BAND_MAX: 9,
  TARGET_BAND_STEP: 0.5,
} as const

export const PHONE_PATTERN = /^\+?\d{8,15}$/
export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const CLEAR_BAND_VALUE = '__none__'

export const TARGET_BAND_OPTIONS = Array.from(
  {
    length:
      (ACCOUNT_LIMITS.TARGET_BAND_MAX - ACCOUNT_LIMITS.TARGET_BAND_MIN) /
        ACCOUNT_LIMITS.TARGET_BAND_STEP +
      1,
  },
  (_, index) => {
    const value =
      ACCOUNT_LIMITS.TARGET_BAND_MIN + index * ACCOUNT_LIMITS.TARGET_BAND_STEP
    return { label: value.toFixed(1), value: String(value) }
  },
)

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
