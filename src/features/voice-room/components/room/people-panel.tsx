import { UserAvatar } from '@/components/shared/user-avatar'
import { Mic, MicOff } from 'lucide-react'
import { useRoomPeople } from '../../hooks/use-room-people'
import { personStatus } from '../../voice-room.util'

export function PeoplePanel({ hostId }: { hostId: string }) {
  return (
    <ul className='divide-y'>
      {useRoomPeople(hostId).map((person) => (
        <li key={person.id} className='flex min-h-16 items-center gap-3 py-2'>
          <UserAvatar
            name={person.name}
            src={person.avatar}
            className='size-10.5'
          />
          <div className='min-w-0 flex-1'>
            <p className='truncate font-semibold'>{person.name}</p>
            <p className='text-muted-foreground text-sm'>
              {personStatus(person)}
            </p>
          </div>
          {person.isMuted ? (
            <MicOff
              role='img'
              aria-label='Đang tắt micro'
              className='text-rose-foreground size-5'
            />
          ) : (
            <Mic
              role='img'
              aria-label='Đang bật micro'
              className='text-mint-foreground size-5'
            />
          )}
        </li>
      ))}
    </ul>
  )
}
