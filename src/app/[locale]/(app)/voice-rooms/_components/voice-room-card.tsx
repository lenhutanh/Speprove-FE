'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { VoiceRoomItem } from '@/types'
import { getInitials } from '@/utils'
import { Crown, Lock, Users } from 'lucide-react'
import React from 'react'

interface VoiceRoomCardProps {
  room: VoiceRoomItem
  onJoin: (room: VoiceRoomItem) => void
}

const getTopicColor = (topicType?: string) => {
  switch (topicType) {
    case 'PART_1':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    case 'PART_2':
      return 'bg-purple-500/10 text-purple-400 border-purple-500/20'
    case 'PART_3':
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    default:
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
  }
}

const getLevelColor = (level?: string) => {
  switch (level) {
    case 'BEGINNER':
      return 'bg-sky-500/10 text-sky-400 border-sky-500/20'
    case 'INTERMEDIATE':
      return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
    case 'ADVANCED':
      return 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    default:
      return 'bg-slate-500/10 text-slate-400 border-slate-500/20'
  }
}

export const VoiceRoomCard: React.FC<VoiceRoomCardProps> = ({
  room,
  onJoin,
}) => {
  const memberList = room.members || []
  const maxVisibleMembers = 5
  const remainingCount = memberList.length - maxVisibleMembers

  return (
    <Card
      onClick={() => onJoin(room)}
      className='group border-border/60 bg-card/60 hover:border-primary/50 hover:bg-card/90 hover:shadow-primary/5 relative flex cursor-pointer flex-col justify-between gap-3 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md'
    >
      <div className='flex items-center justify-between gap-2'>
        <div className='flex flex-wrap items-center gap-1.5'>
          <Badge
            variant='outline'
            className={`px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase ${getTopicColor(
              room.topicType,
            )}`}
          >
            {room.topicType ? room.topicType.replace('_', ' ') : 'FREE TALK'}
          </Badge>
          <Badge
            variant='outline'
            className={`px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase ${getLevelColor(
              room.level,
            )}`}
          >
            {room.level || 'ALL'}
          </Badge>
        </div>

        <div className='text-muted-foreground flex items-center gap-2 text-xs'>
          <div className='flex items-center gap-1 font-medium'>
            <Users className='h-3.5 w-3.5 shrink-0' />
            <span>
              {room.currentParticipants}/{room.maxParticipants}
            </span>
          </div>
          {room.isPrivate && (
            <div className='text-amber-500' title='Phòng có mã PIN'>
              <Lock className='h-3.5 w-3.5 shrink-0' />
            </div>
          )}
        </div>
      </div>

      <h3
        title={room.title}
        className='text-foreground group-hover:text-primary line-clamp-2 h-10 text-sm leading-snug font-semibold tracking-tight transition-colors'
      >
        {room.title}
      </h3>

      <div className='flex items-center justify-between gap-2 py-1'>
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className='relative shrink-0'>
                <Avatar className='border-border h-8 w-8 border shadow-sm transition-transform group-hover:scale-105'>
                  <AvatarImage
                    src={room.host?.avatar || ''}
                    alt={room.host?.name || 'Host'}
                  />
                  <AvatarFallback className='bg-primary/20 text-primary text-xs font-semibold'>
                    {getInitials(room.host?.name || 'Host')}
                  </AvatarFallback>
                </Avatar>
                <div className='ring-background absolute -top-1 -right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-white shadow ring-1'>
                  <Crown className='h-2.5 w-2.5' />
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent side='top'>
              <p className='text-xs'>
                Host:{' '}
                <span className='font-semibold'>
                  {room.host?.name || 'Host'}
                </span>
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className='flex items-center -space-x-1.5 py-0.5'>
          <TooltipProvider delayDuration={200}>
            {memberList.slice(0, maxVisibleMembers).map((member, index) => (
              <Tooltip key={member.id || index}>
                <TooltipTrigger asChild>
                  <Avatar className='border-background h-6 w-6 border shadow-sm transition-transform hover:z-10 hover:scale-110'>
                    <AvatarImage
                      src={member.avatar || ''}
                      alt={member.name || `Member ${index + 1}`}
                    />
                    <AvatarFallback className='bg-muted text-muted-foreground text-[9px] font-medium'>
                      {getInitials(member.name || 'M')}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent side='top'>
                  <p className='text-xs'>{member.name}</p>
                </TooltipContent>
              </Tooltip>
            ))}
            {remainingCount > 0 && (
              <div className='border-background bg-muted text-muted-foreground flex h-6 w-6 items-center justify-center rounded-full border text-[9px] font-semibold shadow-sm'>
                +{remainingCount}
              </div>
            )}
          </TooltipProvider>
        </div>
      </div>
    </Card>
  )
}
