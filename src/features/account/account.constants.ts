export const ACCOUNT_STATUS = {
  ACTIVE: 'ACTIVE',
  LOCKED: 'LOCKED',
} as const

export type AccountStatusType =
  (typeof ACCOUNT_STATUS)[keyof typeof ACCOUNT_STATUS]

export const ACCOUNT_STATUS_OPTIONS = [
  { value: ACCOUNT_STATUS.ACTIVE, label: 'Hoạt động' },
  { value: ACCOUNT_STATUS.LOCKED, label: 'Đã khóa' },
] as const

export const ACCOUNT_LIMITS = {
  FULL_NAME_MIN: 1,
  FULL_NAME_MAX: 56,
  BIO_MAX: 150,
  INTERESTS_MAX: 3,
} as const

export const PHONE_PATTERN = /^\+?\d{8,15}$/

export const OCCUPATION_LABELS = {
  PUPIL: 'Học sinh',
  STUDENT: 'Sinh viên',
  WORKING: 'Đi làm',
  OTHER: 'Khác',
} as const

export type Occupation = keyof typeof OCCUPATION_LABELS

export const INTEREST_LABELS = {
  TRAVEL: 'Du lịch',
  MOVIES: 'Phim ảnh',
  MUSIC: 'Âm nhạc',
  SPORTS: 'Thể thao',
  READING: 'Đọc sách',
  COOKING: 'Nấu ăn',
  TECHNOLOGY: 'Công nghệ',
  GAMES: 'Trò chơi',
} as const

export type Interest = keyof typeof INTEREST_LABELS

export const ACCOUNT_TAB_KEYS = [
  'profile',
  'credit-log',
  'mock-test-history',
  'notifications',
  'voice-setting',
  'mic-setting',
  'change-password',
] as const

export type AccountTabKey = (typeof ACCOUNT_TAB_KEYS)[number]
