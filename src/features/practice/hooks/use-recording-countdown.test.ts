import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useRecordingCountdown } from './use-recording-countdown'

describe('useRecordingCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('stops by itself when the time is over', () => {
    const onAutoStop = vi.fn()
    const { result } = renderHook(() =>
      useRecordingCountdown({ part: 1, isRecording: true, onAutoStop }),
    )

    act(() => {
      result.current.startCountdown()
    })

    expect(result.current.countdown).toBe(result.current.maxTime)

    act(() => {
      vi.advanceTimersByTime(result.current.maxTime * 1000)
    })

    expect(result.current.countdown).toBe(0)
    expect(onAutoStop).toHaveBeenCalledTimes(1)
  })
})
