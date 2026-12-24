import { Button } from '@/components/ui/button'
import { logger } from '@/lib/logger'
import {
  useConnectionState,
  useLocalParticipant,
  useLocalParticipantPermissions,
} from '@livekit/components-react'
import { cn } from 'cn'
import { ConnectionState } from 'livekit-client'
import { LogOut, Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import { useEffect } from 'react'
import { readProfile } from '../../voice-room.util'

const ROUND_CLASS = 'h-14 min-w-14 rounded-full'

interface ControlBarProps {
  /** The host has chosen to be the only one who speaks */
  isListenOnly: boolean
  isDeafened: boolean
  onDeafenedChange: (isDeafened: boolean) => void
  onLeave: () => void
}

export function ControlBar({
  isListenOnly,
  isDeafened,
  onDeafenedChange,
  onLeave,
}: ControlBarProps) {
  const { isMicrophoneEnabled, localParticipant } = useLocalParticipant()
  const isConnected = useConnectionState() === ConnectionState.Connected
  const isSilenced = useLocalParticipantPermissions()?.canPublish === false
  const isBlocked = isListenOnly || isSilenced

  useEffect(() => {
    if (isBlocked && isMicrophoneEnabled) {
      void localParticipant.setMicrophoneEnabled(false)
    }
  }, [isBlocked, isMicrophoneEnabled, localParticipant])

  const microphoneLabel = () => {
    if (!isConnected) return 'Đang kết nối'
    if (isListenOnly) return 'Chỉ chủ phòng được nói'
    if (isSilenced) return 'Chủ phòng đã tắt micro của bạn'
    return isMicrophoneEnabled ? 'Đang bật micro' : 'Đang tắt micro'
  }

  const toggleMicrophone = async () => {
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)
    } catch (error) {
      logger.warn('Cannot switch the microphone:', error)
    }
  }

  const toggleSound = async () => {
    onDeafenedChange(!isDeafened)
    try {
      await localParticipant.setMetadata(
        JSON.stringify({
          ...readProfile(localParticipant.metadata),
          isDeafened: !isDeafened,
        }),
      )
    } catch (error) {
      logger.warn('Cannot tell the room about the sound:', error)
    }
  }

  return (
    <footer className='bg-card sticky bottom-0 z-20 flex shrink-0 items-center justify-center gap-3 border-t p-3.5'>
      <Button
        onClick={() => void toggleMicrophone()}
        disabled={!isConnected || isBlocked}
        className={cn(
          ROUND_CLASS,
          'px-5 text-base font-bold whitespace-normal [&_svg]:size-5',
          !isMicrophoneEnabled &&
            isConnected &&
            'bg-destructive hover:bg-destructive/90 text-white',
        )}
      >
        {isMicrophoneEnabled ? <Mic /> : <MicOff />}
        {microphoneLabel()}
      </Button>
      <Button
        variant='outline'
        onClick={() => void toggleSound()}
        aria-label={isDeafened ? 'Bật âm thanh phòng' : 'Tắt âm thanh phòng'}
        className={cn(ROUND_CLASS, '[&_svg]:size-5')}
      >
        {isDeafened ? <VolumeX className='text-destructive' /> : <Volume2 />}
      </Button>
      <Button
        variant='outline'
        onClick={onLeave}
        aria-label='Rời phòng'
        className={cn(ROUND_CLASS, 'text-base font-semibold [&_svg]:size-5')}
      >
        <LogOut />
        <span className='max-sm:hidden'>Rời phòng</span>
      </Button>
    </footer>
  )
}
