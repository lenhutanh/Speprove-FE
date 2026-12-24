'use client'

import { SPEAKING_TIME } from '@/features/practice/attempt.constants'
import { getRemainingSecondsFromDeadline } from '@/lib/countdown'
import { useCallback, useEffect, useRef, useState } from 'react'

interface UseRecordingCountdownOptions {
  part: number
  isRecording: boolean
  onAutoStop: () => void
}

export function useRecordingCountdown({
  part,
  isRecording,
  onAutoStop,
}: Readonly<UseRecordingCountdownOptions>) {
  const maxTime = SPEAKING_TIME[part] ?? 30
  const [countdown, setCountdown] = useState(maxTime)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const autoStoppedRef = useRef(false)

  const cleanup = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current)
      countdownRef.current = null
    }
  }, [])

  const startCountdown = useCallback(() => {
    cleanup()
    autoStoppedRef.current = false
    setCountdown(maxTime)

    const deadlineMs = Date.now() + maxTime * 1000

    const intervalId = setInterval(() => {
      const next = getRemainingSecondsFromDeadline(deadlineMs)
      setCountdown(next)
      if (next <= 0) {
        clearInterval(intervalId)
        if (countdownRef.current === intervalId) {
          countdownRef.current = null
        }
      }
    }, 250)

    countdownRef.current = intervalId
  }, [maxTime, cleanup])

  useEffect(() => {
    if (isRecording && countdown <= 0 && !autoStoppedRef.current) {
      autoStoppedRef.current = true
      cleanup()
      onAutoStop()
    }
  }, [countdown, isRecording, onAutoStop, cleanup])

  useEffect(() => cleanup, [cleanup])

  return {
    countdown,
    maxTime,
    startCountdown,
    stopCountdown: cleanup,
  }
}
