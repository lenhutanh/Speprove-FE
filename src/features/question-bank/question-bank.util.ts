import { CONTENT_STATUS, OBJECT_ID_RULE, type ContentStatus } from '@/constants'
import { NO_THEME } from './question-bank.constants'

export const normalizeContent = (value: string) =>
  value.trim().replace(/\s+/g, ' ').toLowerCase()

export const splitBulletLines = (value: string) =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

export const joinBulletLines = (bullets: string[] = []) => bullets.join('\n')

export const findDuplicateIndexes = (items: string[]) => {
  const seen = new Set<string>()
  return items.flatMap((item, index) => {
    const key = normalizeContent(item)
    if (seen.has(key)) return [index]
    seen.add(key)
    return []
  })
}

export const NEXT_STATUS = {
  [CONTENT_STATUS.DRAFT]: CONTENT_STATUS.ACTIVE,
  [CONTENT_STATUS.ACTIVE]: CONTENT_STATUS.INACTIVE,
  [CONTENT_STATUS.INACTIVE]: CONTENT_STATUS.ACTIVE,
} as const satisfies Record<ContentStatus, ContentStatus>

export const parseId = (value?: string) =>
  value && OBJECT_ID_RULE.test(value) ? value : undefined

export const parseThemeFilter = (value?: string) =>
  value === NO_THEME ? value : parseId(value)

/** The value of the theme field, as the backend wants it. */
export const toThemeId = (value: string) => (value === NO_THEME ? null : value)

export const parsePage = (value?: string) => {
  const page = Number(value)
  return Number.isInteger(page) && page > 1 ? page : undefined
}
