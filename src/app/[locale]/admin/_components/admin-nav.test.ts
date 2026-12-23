import { describe, expect, it } from 'vitest'
import { ADMIN_NAV_GROUPS } from './admin-nav'

describe('ADMIN_NAV_GROUPS', () => {
  it.each([
    ['/admin/payments', 'Giao dịch', 'PAYMENT:LIST'],
    ['/admin/analytics', 'Phân tích học tập', 'ATTEMPT:LIST'],
  ])('opens %s with its permission', (path, title, permission) => {
    const item = ADMIN_NAV_GROUPS.flatMap((group) => group.items).find(
      ({ href }) => href === path,
    )

    expect(item).toMatchObject({ title, permission })
    expect(item?.disabled).toBeFalsy()
  })
})
