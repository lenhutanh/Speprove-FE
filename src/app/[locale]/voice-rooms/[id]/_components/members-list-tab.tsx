'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { VoiceRoomItem } from '@/types'
import { getInitials } from '@/utils'
import { useParticipants } from '@livekit/components-react'
import { Crown, Mic, MicOff, MoreVertical } from 'lucide-react'
import React from 'react'
import { ParticipantActionMenu } from './participant-action-menu'

interface MembersListTabProps {
  room: VoiceRoomItem
  isHost?: boolean
}

export const MembersListTab: React.FC<MembersListTabProps> = ({
  room,
  isHost = false,
}) => {
  const participants = useParticipants()
  const hostId = room.host?.id
  const roomId = room.id || ''

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div className='text-muted-foreground flex items-center justify-between text-xs'>
        <span>Thành viên trong phòng</span>
        <Badge variant='secondary' className='text-[10px]'>
          {participants.length}/{room.maxParticipants}
        </Badge>
      </div>

      <ScrollArea className='min-h-0 flex-1 pt-2 pr-2'>
        <div className='space-y-2'>
          {participants.map((p) => {
            let avatarUrl: string | null = null
            const isUserHost = p.identity === hostId

            try {
              const meta = JSON.parse(p.metadata || '{}')
              if (meta.avatar) avatarUrl = meta.avatar
            } catch {}

            return (
              <div
                key={p.sid || p.identity}
                className='border-border/40 bg-card flex items-center justify-between rounded-lg border p-2 text-xs'
              >
                <div className='flex min-w-0 items-center gap-2.5'>
                  <Avatar className='h-8 w-8 shrink-0'>
                    <AvatarImage src={avatarUrl || ''} />
                    <AvatarFallback className='text-xs'>
                      {getInitials(p.name || 'U')}
                    </AvatarFallback>
                  </Avatar>
                  <div className='min-w-0'>
                    <div className='flex items-center gap-1'>
                      <span className='text-foreground truncate font-medium'>
                        {p.name || 'Thành viên'}
                      </span>
                      {isUserHost && (
                        <Crown className='h-3 w-3 shrink-0 text-amber-500' />
                      )}
                    </div>
                    <span className='text-muted-foreground text-[10px]'>
                      {isUserHost ? 'Chủ phòng' : 'Thành viên'}
                    </span>
                  </div>
                </div>

                <div className='flex shrink-0 items-center gap-1.5'>
                  {p.isMicrophoneEnabled ? (
                    <Mic className='h-3.5 w-3.5 text-emerald-500' />
                  ) : (
                    <MicOff className='h-3.5 w-3.5 text-rose-500' />
                  )}

                  {isHost && !isUserHost && (
                    <ParticipantActionMenu
                      participant={p}
                      roomId={roomId}
                      isCurrentUserHost={isHost}
                      isTargetHost={isUserHost}
                    >
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        className='text-muted-foreground hover:text-foreground h-7 w-7'
                        title='Tùy chọn thành viên'
                      >
                        <MoreVertical className='h-3.5 w-3.5' />
                      </Button>
                    </ParticipantActionMenu>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}
