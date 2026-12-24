import type { PaginationMeta } from '@/types/api.type'

/** One page of a list that the backend answers whole. */
export const paginate = <T>(
  items: readonly T[],
  page: number,
  limit: number,
): { data: T[]; meta: PaginationMeta } => {
  const totalPages = Math.max(1, Math.ceil(items.length / limit))
  const current = Math.min(page, totalPages)

  return {
    data: items.slice((current - 1) * limit, current * limit),
    meta: {
      page: current,
      limit,
      total: items.length,
      totalPages,
      hasNext: current < totalPages,
      hasPrev: current > 1,
    },
  }
}
