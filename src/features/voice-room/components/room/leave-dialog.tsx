import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useId, useState } from 'react'
import type { LeaveRoom } from '../../hooks/use-leave-room'
import { useRoomPeople } from '../../hooks/use-room-people'
import type { RoomPerson } from '../../voice-room.util'

interface LeaveDialogProps {
  hostId: string
  isHost: boolean
  exit: LeaveRoom
  open: boolean
  onClose: () => void
}

export function LeaveDialog({
  hostId,
  isHost,
  exit,
  open,
  onClose,
}: LeaveDialogProps) {
  const others = useRoomPeople(hostId).filter(({ isMe }) => !isMe)

  if (isHost && others.length > 0) {
    return (
      <HostLeaveDialog
        others={others}
        exit={exit}
        open={open}
        onClose={onClose}
      />
    )
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onClose}
      title={isHost ? 'Kết thúc phòng nhé?' : 'Rời phòng nhé?'}
      description={
        isHost
          ? 'Trong phòng chỉ còn bạn, nên bạn rời đi là phòng kết thúc.'
          : 'Phòng vẫn mở, bạn quay lại lúc nào cũng được nếu còn chỗ.'
      }
      confirmLabel={isHost ? 'Kết thúc phòng' : 'Rời phòng'}
      cancelLabel='Ở lại'
      isLoading={exit.isLeaving}
      onConfirm={isHost ? exit.end : exit.leave}
    />
  )
}

interface HostLeaveDialogProps extends Pick<
  LeaveDialogProps,
  'exit' | 'open' | 'onClose'
> {
  others: RoomPerson[]
}

function HostLeaveDialog({
  others,
  exit,
  open,
  onClose,
}: HostLeaveDialogProps) {
  const selectId = useId()
  const [chosenId, setChosenId] = useState<string>()
  const nextHost = others.find(({ id }) => id === chosenId) ?? others[0]

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Bạn đang là chủ phòng</DialogTitle>
          <DialogDescription>
            Chọn người làm chủ phòng tiếp, hoặc kết thúc phòng cho mọi người.
          </DialogDescription>
        </DialogHeader>
        <div className='space-y-2'>
          <Label htmlFor={selectId}>Chủ phòng mới</Label>
          <Select value={nextHost.id} onValueChange={setChosenId}>
            <SelectTrigger id={selectId} size='touch' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {others.map(({ id, name }) => (
                <SelectItem key={id} value={id}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          size='xl'
          disabled={exit.isLeaving}
          onClick={() => void exit.handOver(nextHost.id)}
        >
          Nhường quyền rồi rời phòng
        </Button>
        <Button
          size='xl'
          variant='outline'
          disabled={exit.isLeaving}
          onClick={() => void exit.end()}
          className='text-rose-foreground hover:text-rose-foreground'
        >
          Kết thúc phòng
        </Button>
      </DialogContent>
    </Dialog>
  )
}
