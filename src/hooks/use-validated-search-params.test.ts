import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import useValidatedSearchParams from './use-validated-search-params'

const replaceMock = vi.fn()
let currentSearch = ''

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(currentSearch),
}))

vi.mock('@/i18n/navigation', () => ({
  usePathname: () => '/forecast',
  useRouter: () => ({ replace: replaceMock }),
}))

describe('[AC16] useValidatedSearchParams', () => {
  const schema = z.object({
    page: z.coerce.number().int().positive().default(1),
    tab: z.enum(['profile', 'billing']).default('profile'),
    search: z.string().default(''),
  })

  beforeEach(() => {
    replaceMock.mockClear()
    currentSearch = ''
  })

  it('falls back safely on bad values without throwing or rewriting URL on load', () => {
    currentSearch = 'page=abc&tab=evil&utm_source=fb&tag=a&tag=b'
    const { result } = renderHook(() => useValidatedSearchParams(schema))

    expect(result.current.params).toEqual({
      page: 1,
      tab: 'profile',
      search: '',
    })
    expect(replaceMock).not.toHaveBeenCalled()
  })

  it('preserves unknown and repeated keys when updating URL on user action', () => {
    currentSearch = 'page=3&utm_source=fb&tag=a&tag=b'
    const { result } = renderHook(() => useValidatedSearchParams(schema))

    act(() => {
      result.current.setParams({ search: 'ielts' })
    })

    expect(replaceMock).toHaveBeenCalledTimes(1)
    const targetUrl = replaceMock.mock.calls[0][0] as string
    expect(targetUrl).toContain('utm_source=fb')
    expect(targetUrl).toContain('tag=a')
    expect(targetUrl).toContain('tag=b')
    expect(targetUrl).toContain('search=ielts')
    expect(targetUrl).not.toContain('page=')
  })
})
