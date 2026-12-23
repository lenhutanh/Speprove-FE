'use client'

import { getRemainingSecondsFromDeadline } from '@/lib/countdown'
import { useEffect, useEffectEvent, useState } from 'react'

/** Counts down from `seconds`; zero stops it. */
export default function useCountdown(seconds: number, onExpire?: () => void) {
  const [prevSeconds, setPrevSeconds] = useState(seconds)
  const [remaining, setRemaining] = useState(seconds)

  if (seconds !== prevSeconds) {
    setPrevSeconds(seconds)
    setRemaining(seconds)
  }

  const expire = useEffectEvent(() => onExpire?.())

  useEffect(() => {
    if (seconds <= 0) return

    const deadlineMs = Date.now() + seconds * 1000
    const intervalId = setInterval(() => {
      const next = getRemainingSecondsFromDeadline(deadlineMs)
      setRemaining(next)
      if (next <= 0) {
        clearInterval(intervalId)
        expire()
      }
    }, 250)

    return () => clearInterval(intervalId)
  }, [seconds])

  const minutes = Math.floor(remaining / 60)
  const secs = remaining % 60
  const display = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  const isExpired = remaining === 0

  return { remaining, display, isExpired }
}
