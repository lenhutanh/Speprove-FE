'use client'

import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  useLocalParticipant,
  useLocalParticipantPermissions,
} from '@livekit/components-react'
import { Mic, MicOff, PhoneOff, Volume2, VolumeX } from 'lucide-react'
import React, { useEffect } from 'react'

interface VoiceRoomControlBarProps {
  isMutedRoomAudio: boolean
  onToggleRoomAudio: () => void
  onLeaveRoom: () => void
  isLeaving?: boolean
  isMutedByHostPolicy?: boolean
}

export const VoiceRoomControlBar: React.FC<VoiceRoomControlBarProps> = ({
  isMutedRoomAudio,
  onToggleRoomAudio,
  onLeaveRoom,
  isLeaving = false,
  isMutedByHostPolicy = false,
}) => {
  const { isMicrophoneEnabled, localParticipant } = useLocalParticipant()
  const permissions = useLocalParticipantPermissions()
  const isSpeakingRevoked = permissions?.canPublish === false
  const isMicBlocked = isMutedByHostPolicy || isSpeakingRevoked

  useEffect(() => {
    if (isMicBlocked && isMicrophoneEnabled && localParticipant) {
      localParticipant.setMicrophoneEnabled(false)
    }
  }, [isMicBlocked, isMicrophoneEnabled, localParticipant])

  const handleToggleMic = async () => {
    if (isMicBlocked) return
    if (localParticipant) {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled)
    }
  }

  const handleToggleRoomAudio = async () => {
    const nextState = !isMutedRoomAudio
    onToggleRoomAudio()
    if (localParticipant) {
      try {
        const currentMeta = JSON.parse(localParticipant.metadata || '{}')
        await localParticipant.setMetadata(
          JSON.stringify({ ...currentMeta, isDeafened: nextState }),
        )
      } catch {}
    }
  }

  return (
    <div className='border-border/80 bg-background/95 flex items-center justify-center gap-3 rounded-full border p-1.5 backdrop-blur-sm'>
      <TooltipProvider delayDuration={150}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type='button'
              variant={isMicrophoneEnabled ? 'default' : 'secondary'}
              size='icon'
              onClick={handleToggleMic}
              disabled={isMicBlocked}
              className={`h-11 w-11 rounded-full transition-all duration-200 ${
                isMicBlocked
                  ? 'border-border/40 bg-muted/50 text-muted-foreground cursor-not-allowed border opacity-50'
                  : isMicrophoneEnabled
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : 'border border-rose-500/30 bg-rose-500/15 text-rose-500 hover:bg-rose-500/25'
              }`}
            >
              {isMicrophoneEnabled ? (
                <Mic className='h-5 w-5' />
              ) : (
                <MicOff className='h-5 w-5' />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side='top'>
            <p className='text-xs'>
              {isSpeakingRevoked
                ? 'Chủ phòng đã khóa quyền phát biểu của bạn'
                : isMutedByHostPolicy
                  ? 'Chủ phòng đang để chế độ chỉ Host phát biểu'
                  : isMicrophoneEnabled
                    ? 'Tắt Micro'
                    : 'Bật Micro'}
            </p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type='button'
              variant='secondary'
              size='icon'
              onClick={handleToggleRoomAudio}
              className={`h-11 w-11 rounded-full transition-all duration-200 ${
                isMutedRoomAudio
                  ? 'border border-amber-500/30 bg-amber-500/15 text-amber-500 hover:bg-amber-500/25'
                  : 'bg-muted text-foreground hover:bg-muted/80'
              }`}
            >
              {isMutedRoomAudio ? (
                <VolumeX className='h-5 w-5' />
              ) : (
                <Volume2 className='h-5 w-5' />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side='top'>
            <p className='text-xs'>
              {isMutedRoomAudio ? 'Bật âm thanh phòng' : 'Tắt âm thanh phòng'}
            </p>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type='button'
              variant='destructive'
              size='icon'
              onClick={onLeaveRoom}
              disabled={isLeaving}
              className='h-11 w-11 rounded-full bg-rose-600 text-white hover:bg-rose-700'
            >
              <PhoneOff className='h-5 w-5' />
            </Button>
          </TooltipTrigger>
          <TooltipContent side='top'>
            <p className='text-xs'>Rời phòng luyện nói</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}
