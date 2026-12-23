import { describe, expect, it } from 'vitest'
import { ADMIN_NAV_GROUPS } from './admin-nav'

describe('ADMIN_NAV_GROUPS', () => {
  it('opens the payments for PAYMENT:LIST', () => {
    const item = ADMIN_NAV_GROUPS.flatMap((group) => group.items).find(
      ({ href }) => href === '/admin/payments',
    )

    expect(item).toMatchObject({
      title: 'Giao dịch',
      permission: 'PAYMENT:LIST',
    })
    expect(item?.disabled).toBeFalsy()
  })
})
