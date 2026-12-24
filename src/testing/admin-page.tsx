import type { ComponentProps } from 'react'
import { vi } from 'vitest'

/** What the mocked hooks and router of an admin page answer with. */
export const adminPage = {
  permissions: new Set<string>(),
  params: {} as Record<string, string>,
  setQueryParams: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
}

/** Starts a test on a fresh page, for an account with these permissions. */
export function openAdminPage(
  permissions: readonly string[],
  params: Record<string, string> = {},
) {
  vi.clearAllMocks()
  adminPage.permissions = new Set(permissions)
  adminPage.params = params
}

const can = (
  permission?: string | readonly string[],
  mode: 'all' | 'any' = 'all',
) => {
  const codes = [permission ?? []].flat()
  if (codes.length === 0) return true
  return mode === 'any'
    ? codes.some((code) => adminPage.permissions.has(code))
    : codes.every((code) => adminPage.permissions.has(code))
}

/** Stands in for `@/hooks`. */
export const mockAdminHooks = {
  usePermission: () => ({ can }),
  useQueryParams: () => ({
    paramsObj: adminPage.params,
    setQueryParams: adminPage.setQueryParams,
    createQueryString: () => '',
  }),
  useDebounce: (value: unknown) => value,
  useMobile: () => false,
}

/** Stands in for `@/i18n/navigation`. */
export const mockAdminNavigation = {
  Link: (props: ComponentProps<'a'>) => <a {...props} />,
  useRouter: () => ({ push: adminPage.push, replace: adminPage.replace }),
}

/** The parts of a browser that menus, selects and pickers ask for. */
export function stubPointerApis() {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.hasPointerCapture = vi.fn()
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
}
