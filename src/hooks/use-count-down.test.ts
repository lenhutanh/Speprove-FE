import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import useCountdown from './use-count-down'

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts down each second and marks expired at zero', () => {
    const { result } = renderHook(() => useCountdown(3))

    expect(result.current.remaining).toBe(3)
    expect(result.current.display).toBe('00:03')
    expect(result.current.isExpired).toBe(false)

    act(() => {
      vi.advanceTimersByTime(3000)
    })

    expect(result.current.remaining).toBe(0)
    expect(result.current.display).toBe('00:00')
    expect(result.current.isExpired).toBe(true)
  })
})
