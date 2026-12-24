import { UserAvatar } from '@/components/shared/user-avatar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from 'cn'
import { MicOff, VolumeX } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { personStatus, type RoomPerson } from '../../voice-room.util'

interface SeatProps {
  person: RoomPerson
  /** What can be done with this person. Without it the seat cannot be pressed. */
  renderMenu?: (close: () => void) => ReactNode
}

export function Seat({ person, renderMenu }: SeatProps) {
  const isMobile = useIsMobile()
  const [isOpen, setIsOpen] = useState(false)
  const face = <Face person={person} isLifted={isOpen} />

  if (!renderMenu) {
    return <div className='flex flex-col items-center p-1.5'>{face}</div>
  }

  const trigger = (
    <button
      type='button'
      aria-label={`${person.name}, ${personStatus(person)}`}
      className='group focus-visible:ring-ring flex cursor-pointer flex-col items-center rounded-2xl p-1.5 outline-none focus-visible:ring-[3px]'
    >
      {face}
    </button>
  )
  const menu = renderMenu(() => setIsOpen(false))

  return isMobile ? (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side='bottom' className='gap-2 rounded-t-2xl p-4'>
        <SheetHeader className='flex-row items-center gap-3 p-2'>
          <UserAvatar
            name={person.name}
            src={person.avatar}
            className='size-13'
          />
          <div className='min-w-0'>
            <SheetTitle className='truncate'>{person.name}</SheetTitle>
            <SheetDescription>{personStatus(person)}</SheetDescription>
          </div>
        </SheetHeader>
        {menu}
      </SheetContent>
    </Sheet>
  ) : (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        aria-label={person.name}
        sideOffset={8}
        className='w-75 rounded-2xl p-2'
      >
        {menu}
      </PopoverContent>
    </Popover>
  )
}

function Face({ person, isLifted }: { person: RoomPerson; isLifted: boolean }) {
  return (
    <span className='flex w-full flex-col items-center gap-2 text-center'>
      <span
        className={cn(
          'relative rounded-full transition-transform motion-safe:group-hover:scale-[1.07]',
          isLifted && 'motion-safe:scale-[1.07]',
        )}
      >
        <UserAvatar
          name={person.name}
          src={person.avatar}
          className={cn(
            'size-20 ring-5 **:data-[slot=avatar-fallback]:text-2xl',
            person.isSpeaking ? 'ring-primary' : 'ring-mint',
          )}
        />
        {person.isMuted && (
          <StateBadge className='bg-destructive -right-1 text-white'>
            <MicOff aria-hidden className='size-4' />
          </StateBadge>
        )}
        {person.isDeafened && (
          <StateBadge className='bg-muted-foreground text-background -left-1'>
            <VolumeX
              role='img'
              aria-label='Đang tắt âm thanh phòng'
              className='size-4'
            />
          </StateBadge>
        )}
      </span>
      <span className='mt-1 line-clamp-1 text-[15px] font-semibold wrap-anywhere'>
        {person.name}
      </span>
      <span className='text-muted-foreground -mt-1.5 text-sm'>
        {personStatus(person)}
      </span>
    </span>
  )
}

function StateBadge({
  className,
  children,
}: {
  className: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'absolute -bottom-1 grid size-7.5 place-items-center rounded-full',
        className,
      )}
    >
      {children}
    </span>
  )
}
