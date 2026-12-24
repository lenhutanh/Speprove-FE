import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import { Lock } from 'lucide-react'
import {
  LEVEL_LABELS,
  TOPIC_LABELS,
  VOICE_ROOM_LEVEL,
} from '../../voice-room.constants'
import type { VoiceRoom } from '../../voice-room.type'
import { roomHref } from '../../voice-room.util'

export function RoomCard({ room }: { room: VoiceRoom }) {
  const { title, host, currentParticipants, maxParticipants } = room
  const isFull = currentParticipants >= maxParticipants

  return (
    <article className='bg-card flex flex-col gap-4 rounded-xl border p-6'>
      <div className='flex flex-wrap items-center gap-2'>
        <Badge variant='soft' className='px-2.5 py-1 text-[13px]'>
          {TOPIC_LABELS[room.topicType]}
        </Badge>
        <Badge variant='secondary' className='px-2.5 py-1 text-[13px]'>
          {room.level === VOICE_ROOM_LEVEL.ALL
            ? 'Tất cả trình độ'
            : LEVEL_LABELS[room.level]}
        </Badge>
        {room.isPrivate && (
          <Lock
            role='img'
            aria-label='Phòng riêng tư'
            className='text-muted-foreground size-4'
          />
        )}
      </div>
      <h2 className='text-lg leading-snug font-bold wrap-anywhere'>{title}</h2>
      <div className='mt-auto flex items-center gap-3'>
        <UserAvatar name={host.name} src={host.avatar} className='size-10' />
        <p className='text-muted-foreground min-w-0 text-[15px] leading-snug'>
          <span className='line-clamp-1'>{host.name} mở phòng</span>
          {currentParticipants} trên {maxParticipants} người
        </p>
      </div>
      {isFull ? (
        <Button size='touch' variant='secondary' disabled>
          Phòng đã đủ người
        </Button>
      ) : (
        <Button asChild size='touch' variant='soft'>
          <Link href={roomHref(room.id)} aria-label={`Vào phòng ${title}`}>
            Vào phòng
          </Link>
        </Button>
      )}
    </article>
  )
}
