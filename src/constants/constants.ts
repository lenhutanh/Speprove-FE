export const EMAIL_RULE = /^\S+@\S+\.\S+$/
export const EMAIL_RULE_MESSAGE =
  'Email không hợp lệ (ví dụ: example@gmail.com)'

export const PASSWORD_MAX_BYTES = 72
export const PASSWORD_RULE = /^(?=.*[a-zA-Z])(?=.*\d).{8,72}$/
export const PASSWORD_RULE_MESSAGE =
  'Mật khẩu phải có từ 8 đến 72 ký tự, bao gồm ít nhất 1 chữ cái và 1 chữ số'
export const PASSWORD_BYTES_MESSAGE = 'Mật khẩu không được vượt quá 72 bytes'

export const OTP_RULE = /^\d{6}$/
export const OTP_RULE_MESSAGE = 'Mã OTP phải bao gồm đúng 6 chữ số'

export const REQUIRED_MESSAGE = 'Trường này là bắt buộc'

export const OBJECT_ID_RULE = /^[a-f\d]{24}$/i
export const OBJECT_ID_RULE_MESSAGE = 'ID không hợp lệ'

export const SPEAKING_SESSION_MODE = {
  PRACTICE: 'practice',
  MOCK: 'mock',
} as const

export const MOCK_TYPE = {
  PART: 'part',
  FULL: 'full',
} as const

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']
export const ALLOWED_AUDIO_EXTENSIONS = [
  '.mp3',
  '.wav',
  '.m4a',
  '.ogg',
  '.webm',
]
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/mp4',
  'audio/ogg',
  'audio/webm',
]

export const LIMIT_IMAGE_SIZE = 5 * 1024 * 1024
export const LIMIT_AUDIO_SIZE = 15 * 1024 * 1024

export const FILE_PURPOSE = {
  SPEAKING_AUDIO: 'SPEAKING_AUDIO',
  AVATAR: 'AVATAR',
  FORECAST_THUMBNAIL: 'FORECAST_THUMBNAIL',
} as const

export const FILE_STATUS = {
  PENDING_UPLOAD: 'PENDING_UPLOAD',
  READY: 'READY',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
  DELETED: 'DELETED',
} as const

export const PART_GROUP = {
  PART1: '1',
  PART2: '2',
  PART3: '3',
} as const

export const PART_KIND = {
  ONE: 1,
  TWO: 2,
  THREE: 3,
} as const

export type PartKind = (typeof PART_KIND)[keyof typeof PART_KIND]

export const CONTENT_STATUS = {
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const

export type ContentStatus = (typeof CONTENT_STATUS)[keyof typeof CONTENT_STATUS]

export const PART3_PER_CUE_CARD_MAX = 20

export const DEFAULT_PAGE_SIZE = 12

export const FORECAST_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
} as const

export const PART2_CATEGORY_OPTIONS = {
  OBJECT: { label: 'Object', value: 'OBJECT' },
  PERSON: { label: 'Person', value: 'PERSON' },
  EVENT: { label: 'Event', value: 'EVENT' },
  ACTIVITY: { label: 'Activity', value: 'ACTIVITY' },
  PLACE: { label: 'Place', value: 'PLACE' },
  FAVOURITE: { label: 'Favourite', value: 'FAVOURITE' },
} as const

export const PART2_CATEGORY = {
  OBJECT: 'OBJECT',
  PERSON: 'PERSON',
  EVENT: 'EVENT',
  ACTIVITY: 'ACTIVITY',
  PLACE: 'PLACE',
  FAVOURITE: 'FAVOURITE',
} as const

export type Part2Category = (typeof PART2_CATEGORY)[keyof typeof PART2_CATEGORY]

export const SPEAKING_SESSION_TYPE = {
  MOCK_PART_1: 'mock_p1',
  MOCK_PART_2: 'mock_p2',
  MOCK_PART_3: 'mock_p3',
  FULL_TEST: 'full_test',
} as const

export type SpeakingSessionType =
  (typeof SPEAKING_SESSION_TYPE)[keyof typeof SPEAKING_SESSION_TYPE]

export const SPEAKING_TIME: Record<number, number> = {
  1: 30,
  2: 120,
  3: 45,
}

export const MIN_RECORDING_SECONDS = 10
export const REPLAY_WINDOW_SECONDS = 5

export function formatCountdown(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
}

export const VERIFY_TARGET = {
  REGISTER: 'verify-register',
  FORGOT_PASSWORD: 'verify-forgot-password',
} as const

export const OTP_TYPE = {
  REGISTER: 'REGISTER',
  FORGOT_PASSWORD: 'FORGOT_PASSWORD',
} as const

export const SOCKET_AUTH_EVENTS = {
  SESSION_REVOKED: 'auth:session-revoked',
} as const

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

export const SOCKET_EVENTS = {
  ATTEMPT_UPDATED: 'attempt:updated',
  MOCK_TEST_UPDATED: 'mock-test:updated',
  PAYMENT_UPDATED: 'payment:updated',
  NOTIFICATION_NEW: 'notification:new',
} as const
