import { UserAvatar } from '@/components/shared/user-avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  INTEREST_LABELS,
  OCCUPATION_LABELS,
} from '@/features/account/account.constants'
import type { UserResType } from '@/types'
import { formatDate } from '@/utils'
import { Pencil } from 'lucide-react'
import type { ReactNode } from 'react'

interface ProfileViewProps {
  user: UserResType
  onEdit: () => void
}

/** The profile as the learner sees it, with what others see on top. */
export function ProfileView({ user, onEdit }: ProfileViewProps) {
  const { bio, occupation, interests = [] } = user
  const joined = `ham gia từ ${formatDate(user.createdAt)}`

  return (
    <div className='flex flex-col gap-5'>
      <div className='flex flex-wrap items-center gap-4.5'>
        <UserAvatar
          name={user.fullName}
          src={user.avatarUrl}
          className='size-24 **:data-[slot=avatar-fallback]:text-3xl'
        />
        <div className='min-w-45 flex-1'>
          <h2 className='text-2xl font-bold wrap-anywhere sm:text-[26px]'>
            {user.fullName}
          </h2>
          <p className='text-muted-foreground'>
            {occupation && occupation !== 'OTHER'
              ? `${OCCUPATION_LABELS[occupation]}, t${joined}`
              : `T${joined}`}
          </p>
        </div>
        <Button variant='outline' size='xl' onClick={onEdit}>
          <Pencil />
          Chỉnh sửa
        </Button>
      </div>

      {bio && <p className='max-w-[60ch] text-[17px] wrap-anywhere'>{bio}</p>}
      {interests.length > 0 && (
        <ul aria-label='Sở thích' className='flex flex-wrap gap-2'>
          {interests.map((interest) => (
            <li key={interest}>
              <Badge variant='soft' className='px-3.5 py-1.5 text-[15px]'>
                {INTEREST_LABELS[interest]}
              </Badge>
            </li>
          ))}
        </ul>
      )}
      {!bio && interests.length === 0 && (
        <p className='bg-mint text-leaf rounded-xl px-4.5 py-4'>
          Bạn chưa giới thiệu gì. Thêm vài lời để bạn cùng phòng luyện nói dễ
          bắt chuyện nhé.
        </p>
      )}

      <section className='flex flex-col gap-3.5 border-t pt-5'>
        <div>
          <h3 className='text-lg font-bold'>Thông tin riêng</h3>
          <p className='text-muted-foreground text-[15px]'>
            Bạn học khác không thấy phần này.
          </p>
        </div>
        <dl className='grid gap-4 sm:grid-cols-2'>
          <PrivateFact name='Email'>{user.email}</PrivateFact>
          <PrivateFact name='Số điện thoại'>
            {user.phone || 'Chưa có'}
          </PrivateFact>
        </dl>
      </section>
    </div>
  )
}

function PrivateFact({
  name,
  children,
}: {
  name: string
  children: ReactNode
}) {
  return (
    <div>
      <dt className='text-muted-foreground text-[15px]'>{name}</dt>
      <dd className='mt-0.5 wrap-anywhere'>{children}</dd>
    </div>
  )
}
