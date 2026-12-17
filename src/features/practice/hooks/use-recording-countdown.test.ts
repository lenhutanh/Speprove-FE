import { MIN_RECORDING_SECONDS } from '@/features/practice/attempt.constants'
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

  it('unlocks stop after minimum seconds and triggers onAutoStop at deadline', () => {
    const onAutoStop = vi.fn()
    const { result } = renderHook(() =>
      useRecordingCountdown({ part: 1, isRecording: true, onAutoStop }),
    )

    act(() => {
      result.current.startCountdown()
    })

    expect(result.current.canStop).toBe(false)
    expect(result.current.countdown).toBe(result.current.maxTime)

    act(() => {
      vi.advanceTimersByTime(MIN_RECORDING_SECONDS * 1000)
    })
    expect(result.current.canStop).toBe(true)

    act(() => {
      vi.advanceTimersByTime(result.current.maxTime * 1000)
    })

    expect(result.current.countdown).toBe(0)
    expect(onAutoStop).toHaveBeenCalledTimes(1)
  })
})
