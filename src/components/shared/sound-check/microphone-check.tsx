'use client'

import { AudioPlayer } from '@/components/shared/audio-player'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useRecorder } from '@/hooks'
import { pausePlayingAudio } from '@/hooks/use-audio'
import { useAudioDevices } from '@/hooks/use-audio-devices'
import { logger } from '@/lib/logger'
import { useAppPreference } from '@/store'
import { CircleAlert, Mic, Square } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { DeviceSelect } from './device-select'
import { LevelMeter } from './level-meter'

/** Choose a microphone, say something, hear it again. */
export function MicrophoneCheck() {
  const t = useTranslations('errors.recorder')
  const { deviceId, setDeviceId } = useAppPreference()
  const { microphones, ...access } = useAudioDevices()
  const recorder = useRecorder()
  const [sampleUrl, setSampleUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!sampleUrl) return
    return () => URL.revokeObjectURL(sampleUrl)
  }, [sampleUrl])

  const start = () => {
    pausePlayingAudio()
    setSampleUrl(null)
    void recorder.startRecording()
  }

  const stop = async () => {
    try {
      setSampleUrl(URL.createObjectURL(await recorder.stopRecording()))
    } catch (error) {
      logger.error('Failed to stop the microphone check', error)
    }
  }

  const errorKind = access.errorKind ?? recorder.errorKind
  if (errorKind) {
    return (
      <div className='flex flex-col items-start gap-3.5'>
        <Alert variant='warning'>
          <CircleAlert />
          <AlertDescription className='text-[15px]'>
            {t(errorKind)}
          </AlertDescription>
        </Alert>
        <Button
          type='button'
          size='xl'
          variant='outline'
          onClick={() => void access.askForMicrophone().then(start)}
        >
          Thử lại
        </Button>
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-3.5'>
      <DeviceSelect
        label='Thiết bị thu'
        defaultName='Micro mặc định'
        devices={microphones}
        value={deviceId}
        onChange={(next) => {
          setDeviceId(next)
          setSampleUrl(null)
        }}
        disabled={recorder.isRecording}
      />
      {sampleUrl ? (
        <div className='flex flex-wrap items-center gap-3'>
          <AudioPlayer
            url={sampleUrl}
            label='Bản nói thử'
            className='min-w-64 flex-1'
          />
          <Button type='button' size='xl' variant='outline' onClick={start}>
            Nói lại
          </Button>
        </div>
      ) : (
        <>
          <div className='flex flex-wrap items-center gap-4'>
            {recorder.isRecording ? (
              <Button
                type='button'
                size='xl'
                variant='outline'
                onClick={() => void stop()}
                className='text-destructive'
              >
                <Square className='fill-current' />
                Dừng
              </Button>
            ) : (
              <Button type='button' size='xl' variant='outline' onClick={start}>
                <Mic />
                Nói thử
              </Button>
            )}
            <LevelMeter analyser={recorder.analyser} />
          </div>
          <p className='text-muted-foreground text-[15px]'>
            Thanh sáng lên khi bạn nói là micro đang chạy tốt.
          </p>
        </>
      )}
    </div>
  )
}
