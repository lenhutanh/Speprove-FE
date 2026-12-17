import { CONTENT_STATUS } from '@/constants'

export const TOPIC_PERMISSION = {
  LIST: 'TOPIC:LIST',
  CREATE: 'TOPIC:CREATE',
  UPDATE: 'TOPIC:UPDATE',
} as const

export const QUESTION_PERMISSION = {
  LIST: 'QUESTION:LIST',
  CREATE: 'QUESTION:CREATE',
  UPDATE: 'QUESTION:UPDATE',
} as const

export const TOPIC_LIMITS = {
  NAME_MIN: 1,
  NAME_MAX: 150,
  IMPORT_MAX: 100,
} as const

export const QUESTION_LIMITS = {
  CONTENT_MIN: 1,
  CONTENT_MAX: 1000,
  BULLET_MIN: 1,
  BULLET_MAX: 300,
  BULLETS_MAX: 10,
  IMPORT_MAX: 100,
} as const

export const IMPORT_FILE_MAX_BYTES = 256 * 1024

export const ADD_MODE = { SINGLE: 'single', JSON: 'json' } as const

export type AddMode = (typeof ADD_MODE)[keyof typeof ADD_MODE]

export const CONTENT_STATUS_LABEL = {
  [CONTENT_STATUS.DRAFT]: 'Bản nháp',
  [CONTENT_STATUS.ACTIVE]: 'Hoạt động',
  [CONTENT_STATUS.INACTIVE]: 'Tạm dừng',
} as const

export const BANK_PICKER_LIMIT = 20
