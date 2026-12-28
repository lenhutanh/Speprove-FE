import { describe, expect, it } from 'vitest'
import { ADMIN_NAV_GROUPS, isActiveNavItem } from './admin-nav'

describe('ADMIN_NAV_GROUPS', () => {
  it.each([
    ['/admin/payments', 'Giao dịch', 'PAYMENT:LIST'],
    ['/admin/themes', 'Chủ đề lớn', 'THEME:LIST'],
    ['/admin/analytics', 'Phân tích học tập', 'ATTEMPT:LIST'],
  ])('opens %s with its permission', (path, title, permission) => {
    const item = ADMIN_NAV_GROUPS.flatMap((group) => group.items).find(
      ({ href }) => href === path,
    )

    expect(item).toMatchObject({ title, permission })
  })
})

describe('isActiveNavItem', () => {
  it.each([
    ['/admin', '/admin', true],
    ['/admin/topics', '/admin', false],
    ['/admin/topics/1', '/admin/topics', true],
    ['/admin/accounts', '/admin/account', false],
  ])('on %s, %s is %s', (pathname, href, expected) => {
    expect(isActiveNavItem(pathname, href)).toBe(expected)
  })
})
