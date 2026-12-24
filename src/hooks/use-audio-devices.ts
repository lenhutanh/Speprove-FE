'use client'

import {
  classifyRecorderError,
  type RecorderErrorKind,
} from '@/hooks/use-recorder'
import { logger } from '@/lib/logger'
import { useCallback, useEffect, useState } from 'react'

/** Chrome lists these beside the devices they point to. */
const ALIASES = ['default', 'communications']

const isRealDevice = ({ deviceId }: MediaDeviceInfo) =>
  deviceId !== '' && !ALIASES.includes(deviceId)

/** The microphones and speakers of this computer. The browser names them only once the microphone is allowed. */
export function useAudioDevices() {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [errorKind, setErrorKind] = useState<RecorderErrorKind | null>(null)

  const askForMicrophone = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((track) => track.stop())
      setDevices(await navigator.mediaDevices.enumerateDevices())
      setErrorKind(null)
    } catch (error) {
      logger.warn('Failed to list the audio devices:', error)
      setErrorKind(classifyRecorderError(error))
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void askForMicrophone()
    navigator.mediaDevices?.addEventListener?.('devicechange', askForMicrophone)
    return () =>
      navigator.mediaDevices?.removeEventListener?.(
        'devicechange',
        askForMicrophone,
      )
  }, [askForMicrophone])

  return {
    microphones: devices.filter(
      (device) => device.kind === 'audioinput' && isRealDevice(device),
    ),
    speakers: devices.filter(
      (device) => device.kind === 'audiooutput' && isRealDevice(device),
    ),
    errorKind,
    askForMicrophone,
  }
}

export type AudioDevices = ReturnType<typeof useAudioDevices>
