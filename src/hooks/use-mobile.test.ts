import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import useMobile from './use-mobile'

describe('useMobile', () => {
  it('reads matchMedia state and updates on media query change', () => {
    let matches = true
    let listener: (() => void) | null = null

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        get matches() {
          return matches
        },
        addEventListener: (_event: string, cb: () => void) => {
          listener = cb
        },
        removeEventListener: vi.fn(),
      })),
    )

    const { result } = renderHook(() => useMobile())
    expect(result.current).toBe(true)

    act(() => {
      matches = false
      listener?.()
    })
    expect(result.current).toBe(false)
  })
})
