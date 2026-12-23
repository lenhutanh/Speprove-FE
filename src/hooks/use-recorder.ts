'use client'

import { logger } from '@/lib/logger'
import { useAppPreference } from '@/store'
import { useCallback, useEffect, useRef, useState } from 'react'
import type RecordRTCType from 'recordrtc'

export type RecorderErrorKind = 'permission_denied' | 'no_device' | 'unknown'

type AudioContextConstructor = typeof AudioContext

export function classifyRecorderError(err: unknown): RecorderErrorKind {
  if (
    err instanceof DOMException ||
    (err && typeof err === 'object' && 'name' in err)
  ) {
    const name = String((err as { name?: unknown }).name)
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'permission_denied'
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'no_device'
    }
  }
  return 'unknown'
}

function getAudioContextConstructor(): AudioContextConstructor | undefined {
  return (
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: AudioContextConstructor })
      .webkitAudioContext
  )
}

function closeAudioContext(ctx: AudioContext | null): void {
  if (ctx && ctx.state !== 'closed') {
    ctx.close().catch(() => {
      return
    })
  }
}

export function useRecorder() {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [errorKind, setErrorKind] = useState<RecorderErrorKind | null>(null)

  const recorderRef = useRef<RecordRTCType | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const isStartingRef = useRef(false)
  const isMountedRef = useRef(true)

  const releaseMedia = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    closeAudioContext(audioCtxRef.current)
    audioCtxRef.current = null
    setAnalyser(null)
  }, [])

  const destroyRecorder = useCallback(() => {
    releaseMedia()
    if (recorderRef.current) {
      recorderRef.current.destroy()
      recorderRef.current = null
    }
    setIsRecording(false)
  }, [releaseMedia])

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      destroyRecorder()
    }
  }, [destroyRecorder])

  const startRecording = useCallback(async () => {
    if (isStartingRef.current || recorderRef.current) {
      return false
    }

    isStartingRef.current = true
    setErrorKind(null)

    try {
      const RecordRTCModule = await import('recordrtc')
      const RecordRTC = RecordRTCModule.default

      const { deviceId } = useAppPreference.getState()

      let stream: MediaStream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: deviceId ? { deviceId: { exact: deviceId } } : true,
        })
      } catch (err) {
        if (!deviceId) throw err
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      }
      streamRef.current = stream
      if (!isMountedRef.current) {
        destroyRecorder()
        return false
      }

      const AudioContextClass = getAudioContextConstructor()
      if (!AudioContextClass) {
        throw new Error('AudioContext is not supported in this browser')
      }

      const audioCtx = new AudioContextClass()
      audioCtxRef.current = audioCtx
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume()
      }

      const source = audioCtx.createMediaStreamSource(stream)
      const analyserNode = audioCtx.createAnalyser()
      analyserNode.fftSize = 256
      analyserNode.smoothingTimeConstant = 0.8
      source.connect(analyserNode)
      setAnalyser(analyserNode)

      const recorder = new RecordRTC(stream, {
        type: 'audio',
        recorderType: RecordRTC.StereoAudioRecorder,
        mimeType: 'audio/wav',
        numberOfAudioChannels: 1,
        desiredSampRate: 16000,
      })

      recorder.startRecording()
      recorderRef.current = recorder
      setIsRecording(true)

      return true
    } catch (err) {
      destroyRecorder()
      const kind = classifyRecorderError(err)
      setErrorKind(kind)
      logger.error('Failed to start recording', err)
      return false
    } finally {
      isStartingRef.current = false
    }
  }, [destroyRecorder])

  const stopRecording = useCallback((): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const activeRecorder = recorderRef.current
      if (!activeRecorder) {
        reject(new Error('Recorder not started'))
        return
      }

      setAnalyser(null)
      setIsRecording(false)

      closeAudioContext(audioCtxRef.current)
      audioCtxRef.current = null

      activeRecorder.stopRecording(() => {
        const blob = activeRecorder.getBlob()
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop())
          streamRef.current = null
        }
        recorderRef.current = null
        resolve(blob)
      })
    })
  }, [])

  return {
    analyser,
    isRecording,
    errorKind,
    startRecording,
    stopRecording,
    destroyRecorder,
  }
}
