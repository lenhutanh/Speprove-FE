'use client'

import {
  MIN_RECORDING_SECONDS,
  SPEAKING_TIME,
} from '@/features/practice/attempt.constants'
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
  const [canStop, setCanStop] = useState(false)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const stopLockRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autoStoppedRef = useRef(false)

  const cleanup = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current)
      countdownRef.current = null
    }
    if (stopLockRef.current) {
      clearTimeout(stopLockRef.current)
      stopLockRef.current = null
    }
  }, [])

  const startCountdown = useCallback(() => {
    cleanup()
    autoStoppedRef.current = false
    setCanStop(false)
    setCountdown(maxTime)

    const deadlineMs = Date.now() + maxTime * 1000

    stopLockRef.current = setTimeout(
      () => setCanStop(true),
      MIN_RECORDING_SECONDS * 1000,
    )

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
      setCanStop(true)
      onAutoStop()
    }
  }, [countdown, isRecording, onAutoStop, cleanup])

  useEffect(() => cleanup, [cleanup])

  return {
    countdown,
    maxTime,
    canStop,
    startCountdown,
    stopCountdown: cleanup,
  }
}
