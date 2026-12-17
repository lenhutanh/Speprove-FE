import { CONTENT_STATUS, type ContentStatus } from '@/constants'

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

export const ALL_FILTER = 'ALL'

export const parsePage = (value?: string) => {
  const page = Number(value)
  return Number.isInteger(page) && page > 1 ? page : undefined
}
