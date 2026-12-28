import { CONTENT_DIFFICULTY, CONTENT_STATUS, PART_KIND } from '@/constants'

export const THEME_LIMITS = {
  NAME_MAX: 100,
  SLUG_MAX: 150,
} as const

/** The choice for content without a theme, in the filters and the forms */
export const NO_THEME = 'none'

export const NO_THEME_LABEL = 'Chưa có chủ đề lớn'

export const WRONG_THEME_CODE =
  'Có mã chủ đề lớn không đúng. Mã đúng nằm trong trang Chủ đề lớn.'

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

export const CONTENT_STATUS_OPTIONS = Object.values(CONTENT_STATUS).map(
  (value) => ({ value, label: CONTENT_STATUS_LABEL[value] }),
)

export const CONTENT_DIFFICULTY_LABEL = {
  [CONTENT_DIFFICULTY.EASY]: 'Dễ',
  [CONTENT_DIFFICULTY.MEDIUM]: 'Trung bình',
  [CONTENT_DIFFICULTY.HARD]: 'Khó',
} as const

export const CONTENT_DIFFICULTY_OPTIONS = Object.values(CONTENT_DIFFICULTY).map(
  (value) => ({ value, label: CONTENT_DIFFICULTY_LABEL[value] }),
)

export const PART_OPTIONS = Object.values(PART_KIND).map((part) => ({
  value: String(part),
  label: `Part ${part}`,
}))

export const BANK_PICKER_LIMIT = 20

export const DRAFT_NOTE =
  'Mục mới là bản nháp. Soát xong thì kích hoạt để người học thấy.'
