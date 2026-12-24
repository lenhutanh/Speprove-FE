import { describe, expect, it } from 'vitest'
import { paginate } from './paginate.util'

const items = [1, 2, 3, 4, 5]

describe('paginate', () => {
  it('cuts one page and says where it is', () => {
    expect(paginate(items, 2, 2)).toEqual({
      data: [3, 4],
      meta: {
        page: 2,
        limit: 2,
        total: 5,
        totalPages: 3,
        hasNext: true,
        hasPrev: true,
      },
    })
  })

  it('stays on the last page when the address asks for more', () => {
    expect(paginate(items, 9, 2)).toMatchObject({
      data: [5],
      meta: { page: 3, hasNext: false },
    })
  })

  it('has one empty page for an empty list', () => {
    expect(paginate([], 1, 2)).toMatchObject({
      data: [],
      meta: { page: 1, totalPages: 1, hasNext: false, hasPrev: false },
    })
  })
})
