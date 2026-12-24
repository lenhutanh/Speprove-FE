import { Skeleton } from '@/components/ui/skeleton'
import {
  INTEREST_LABELS,
  OCCUPATION_LABELS,
} from '@/features/account/account.constants'
import { useIntroductionQuery } from '../../voice-room.query'
import type { RoomPerson } from '../../voice-room.util'

interface PersonIntroductionProps {
  roomId: string
  person: RoomPerson
}

/** What a person tells about themselves, for the others in the room. */
export function PersonIntroduction({
  roomId,
  person,
}: PersonIntroductionProps) {
  const { data, isPending, isError } = useIntroductionQuery(roomId, person.id)

  if (isPending) return <Skeleton className='m-3 h-11' />

  const { bio, occupation, interests = [] } = data?.data ?? {}
  const job =
    occupation && occupation !== 'OTHER' ? OCCUPATION_LABELS[occupation] : ''
  const likes = interests.map((interest) => INTEREST_LABELS[interest])

  if (!job && !bio && likes.length === 0) {
    return (
      <p className='text-muted-foreground px-3 py-2 text-[15px]'>
        {isError
          ? `Chưa tải được lời giới thiệu của ${person.name}.`
          : `${person.name} chưa giới thiệu gì.`}
      </p>
    )
  }

  return (
    <div className='px-3 py-2 text-[15px]'>
      {job && <p className='font-semibold'>{job}</p>}
      {likes.length > 0 && (
        <p className='text-muted-foreground'>
          Thích {likes.join(', ').toLowerCase()}
        </p>
      )}
      {bio && <p className='mt-1.5 wrap-anywhere'>{bio}</p>}
    </div>
  )
}
