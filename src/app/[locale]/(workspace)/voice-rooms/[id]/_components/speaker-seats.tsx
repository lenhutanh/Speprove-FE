'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { VoiceRoomItem } from '@/types'
import { getInitials } from '@/utils'
import { useIsSpeaking, useParticipants } from '@livekit/components-react'
import { Participant } from 'livekit-client'
import { Crown, MicOff, VolumeX } from 'lucide-react'
import React from 'react'
import { ParticipantActionMenu } from './participant-action-menu'

interface SpeakerSeatsProps {
  room: VoiceRoomItem
  currentUserId?: string
  isMutedRoomAudio?: boolean
}

const ParticipantSeat = ({
  participant,
  roomId,
  hostId,
  isCurrentUserHost,
  isMutedRoomAudio,
}: {
  participant: Participant
  roomId: string
  hostId: string
  isCurrentUserHost: boolean
  isMutedRoomAudio?: boolean
}) => {
  const isSpeaking = useIsSpeaking(participant)
  const isMicrophoneEnabled = participant.isMicrophoneEnabled

  let avatarUrl: string | null = null
  const isHost = participant.identity === hostId
  let isDeafened = false

  try {
    const meta = JSON.parse(participant.metadata || '{}')
    if (meta.avatar) avatarUrl = meta.avatar
    if (meta.isDeafened !== undefined) isDeafened = Boolean(meta.isDeafened)
  } catch {}

  if (participant.isLocal && isMutedRoomAudio !== undefined) {
    isDeafened = isMutedRoomAudio
  }

  const canPerformActions = isCurrentUserHost && !participant.isLocal && !isHost

  return (
    <div className='flex flex-col items-center justify-center space-y-2'>
      <div className='relative'>
        <ParticipantActionMenu
          participant={participant}
          roomId={roomId}
          isCurrentUserHost={isCurrentUserHost}
          isTargetHost={isHost}
        >
          <div
            className={`relative flex h-20 w-20 items-center justify-center rounded-full transition-all duration-300 sm:h-22 sm:w-22 md:h-24 md:w-24 ${
              canPerformActions
                ? 'cursor-pointer hover:scale-105 active:scale-95'
                : ''
            } ${
              isSpeaking
                ? 'ring-offset-background shadow-lg ring-4 shadow-emerald-500/30 ring-emerald-500 ring-offset-2'
                : 'ring-border/60 hover:ring-primary/40 ring-2'
            }`}
            role={canPerformActions ? 'button' : undefined}
            tabIndex={canPerformActions ? 0 : undefined}
          >
            <Avatar className='h-full w-full'>
              <AvatarImage
                src={avatarUrl || ''}
                alt={participant.name || 'Member'}
                className='object-cover'
              />
              <AvatarFallback className='bg-primary/20 text-primary text-lg font-bold sm:text-xl'>
                {getInitials(participant.name || 'User')}
              </AvatarFallback>
            </Avatar>
          </div>
        </ParticipantActionMenu>

        {isHost && (
          <div className='ring-background absolute -top-1 -right-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white shadow ring-2'>
            <Crown className='h-3.5 w-3.5' />
          </div>
        )}

        {!isMicrophoneEnabled && (
          <div className='ring-background absolute -right-1 -bottom-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white shadow ring-2'>
            <MicOff className='h-3.5 w-3.5' />
          </div>
        )}

        {isDeafened && (
          <div className='bg-muted-foreground ring-background absolute -bottom-1 -left-1 z-10 flex h-6 w-6 items-center justify-center rounded-full text-white shadow ring-2'>
            <VolumeX className='h-3.5 w-3.5' />
          </div>
        )}

        {isSpeaking && (
          <div className='absolute -bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-emerald-500 px-1.5 py-0.5 shadow-sm'>
            <span className='h-2 w-0.5 animate-pulse bg-white' />
            <span className='h-3 w-0.5 animate-bounce bg-white' />
            <span className='h-1.5 w-0.5 animate-pulse bg-white' />
          </div>
        )}
      </div>

      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className='w-24 text-center sm:w-28'>
              <span className='text-foreground block truncate text-xs font-medium sm:text-sm'>
                {participant.name || 'Thành viên'}
              </span>
            </div>
          </TooltipTrigger>
          <TooltipContent side='bottom'>
            <p className='text-xs'>{participant.name || 'Thành viên'}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
}

export const SpeakerSeats: React.FC<SpeakerSeatsProps> = ({
  room,
  currentUserId,
  isMutedRoomAudio = false,
}) => {
  const participants = useParticipants()
  const hostId = room.host?.id || ''
  const isCurrentUserHost = !!currentUserId && hostId === currentUserId
  const roomId = room.id || ''

  return (
    <div className='mx-auto my-auto flex w-full max-w-3xl flex-wrap items-center justify-center gap-6 py-6 sm:gap-8 md:gap-10'>
      {participants.map((p) => (
        <ParticipantSeat
          key={p.sid || p.identity}
          participant={p}
          roomId={roomId}
          hostId={hostId}
          isCurrentUserHost={isCurrentUserHost}
          isMutedRoomAudio={isMutedRoomAudio}
        />
      ))}
    </div>
  )
}
