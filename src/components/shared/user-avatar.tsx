import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/utils'

interface UserAvatarProps {
  name?: string | null
  src?: string | null
  className?: string
}

export function UserAvatar({ name, src, className }: UserAvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage src={src ?? undefined} alt='' />
      <AvatarFallback className='font-semibold'>
        {getInitials(name ?? '')}
      </AvatarFallback>
    </Avatar>
  )
}
