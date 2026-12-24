import { Button } from '@/components/ui/button'
import { cn } from 'cn'
import { Crown, Mic, MicOff, UserX, type LucideIcon } from 'lucide-react'
import type { RoomPerson } from '../../voice-room.util'

interface HostActionsProps {
  person: RoomPerson
  onSpeakingChange: (maySpeak: boolean) => void
  onHandOver: () => void
  onRemove: () => void
}

export function HostActions({
  person,
  onSpeakingChange,
  onHandOver,
  onRemove,
}: HostActionsProps) {
  return (
    <div className='mt-1.5 flex flex-col border-t pt-1.5'>
      {person.maySpeak ? (
        <ActionButton
          icon={MicOff}
          label='Tắt micro'
          onClick={() => onSpeakingChange(false)}
        />
      ) : (
        <ActionButton
          icon={Mic}
          label='Cho nói lại'
          onClick={() => onSpeakingChange(true)}
        />
      )}
      <ActionButton
        icon={Crown}
        label='Nhường quyền chủ phòng'
        onClick={onHandOver}
      />
      <ActionButton
        icon={UserX}
        label='Mời ra khỏi phòng'
        onClick={onRemove}
        className='text-rose-foreground hover:text-rose-foreground'
      />
    </div>
  )
}

interface ActionButtonProps {
  icon: LucideIcon
  label: string
  onClick: () => void
  className?: string
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  className,
}: ActionButtonProps) {
  return (
    <Button
      variant='ghost'
      size='touch'
      onClick={onClick}
      className={cn('h-12 justify-start gap-3.5 px-3', className)}
    >
      <Icon />
      {label}
    </Button>
  )
}
