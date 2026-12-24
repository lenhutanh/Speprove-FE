'use client'

import { logger } from '@/lib/logger'
import { useAppPreference } from '@/store'
import { useCallback, useEffect, useRef, useState } from 'react'

let playingAudio: HTMLAudioElement | null = null

/** Only one sound plays at a time; the recorder also needs silence. */
export const pausePlayingAudio = () => playingAudio?.pause()

/** Uses the speaker and the volume chosen in the settings. Safari cannot choose a speaker. */
function applyOutput(audio: HTMLAudioElement) {
  const { speakerId, volume } = useAppPreference.getState()
  audio.volume = volume
  if (!audio.setSinkId || audio.sinkId === (speakerId ?? '')) return
  audio
    .setSinkId(speakerId ?? '')
    .catch((error) => logger.warn('Failed to use the chosen speaker:', error))
}

export interface UseAudioOptions {
  url?: string
  /** Gets the address on the first press, for sounds that are made on demand */
  resolveUrl?: () => Promise<string | undefined>
  /** Plays only a part of the file, in seconds */
  startTime?: number
  endTime?: number
  /** Every press starts from the beginning again */
  restarts?: boolean
  /** Plays by itself after this many milliseconds */
  autoPlayAfter?: number
  onEnded?: () => void
  /** The browser refused to play by itself, or the file cannot be played */
  onFailed?: () => void
}

export function useAudio({
  url,
  resolveUrl,
  startTime = 0,
  endTime,
  restarts = false,
  autoPlayAfter,
  onEnded,
  onFailed,
}: UseAudioOptions) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const isMountedRef = useRef(false)
  const listenersRef = useRef({ onEnded, onFailed })

  useEffect(() => {
    listenersRef.current = { onEnded, onFailed }
  })

  const open = useCallback((source: string) => {
    const audio = new Audio(source)
    applyOutput(audio)
    audio.onplay = () => {
      if (playingAudio !== audio) playingAudio?.pause()
      playingAudio = audio
      setIsPlaying(true)
    }
    audio.onpause = () => setIsPlaying(false)
    audio.onended = () => {
      setIsPlaying(false)
      setTime(0)
      listenersRef.current.onEnded?.()
    }
    audio.onloadedmetadata = () => setDuration(audio.duration)
    audioRef.current = audio
    return audio
  }, [])

  useEffect(
    () =>
      useAppPreference.subscribe(() => {
        if (audioRef.current) applyOutput(audioRef.current)
      }),
    [],
  )

  const close = useCallback(() => {
    clearTimeout(timerRef.current)
    audioRef.current?.pause()
    audioRef.current = null
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      close()
    }
  }, [close])

  useEffect(() => {
    if (!url) return

    const audio = open(url)
    if (autoPlayAfter !== undefined) {
      timerRef.current = setTimeout(() => {
        audio.play().catch((error) => {
          if (audioRef.current !== audio) return
          logger.warn('Autoplay blocked:', error)
          listenersRef.current.onFailed?.()
        })
      }, autoPlayAfter)
    }
    return () => {
      close()
      setTime(0)
      setDuration(0)
    }
  }, [url, autoPlayAfter, open, close])

  useEffect(() => {
    if (!isPlaying) return

    let frame = requestAnimationFrame(function follow() {
      const audio = audioRef.current
      if (audio) {
        setTime(audio.currentTime)
        if (endTime !== undefined && audio.currentTime >= endTime) audio.pause()
      }
      frame = requestAnimationFrame(follow)
    })
    return () => cancelAnimationFrame(frame)
  }, [isPlaying, endTime])

  const fetchAudio = async () => {
    if (!resolveUrl) return null

    setIsFetching(true)
    try {
      const source = await resolveUrl()
      return source && isMountedRef.current ? open(source) : null
    } catch (error) {
      logger.warn('Failed to resolve audio URL:', error)
      return null
    } finally {
      setIsFetching(false)
    }
  }

  const toggle = async () => {
    clearTimeout(timerRef.current)
    if (isPlaying) {
      audioRef.current?.pause()
      return
    }

    const audio = audioRef.current ?? (await fetchAudio())
    if (!audio) return
    if (restarts || endTime !== undefined) audio.currentTime = startTime
    audio.play().catch((error) => logger.warn('Playback failed:', error))
  }

  const seek = (seconds: number) => {
    if (!audioRef.current) return
    audioRef.current.currentTime = seconds
    setTime(seconds)
  }

  return {
    isPlaying,
    isFetching,
    canPlay: Boolean(url || resolveUrl),
    time,
    duration: Number.isFinite(duration) ? duration : 0,
    toggle,
    seek,
  }
}

export type AudioControls = ReturnType<typeof useAudio>
