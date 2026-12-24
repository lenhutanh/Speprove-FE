import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Copy, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { useRenewInviteCodeMutation } from '../../voice-room.query'
import type { VoiceRoom } from '../../voice-room.type'

interface InviteDialogProps {
  room: VoiceRoom
  link: string
  onClose: () => void
}

export function InviteDialog({ room, link, onClose }: InviteDialogProps) {
  const { mutate: renew, isPending } = useRenewInviteCodeMutation(room.id)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      toast.success('Đã chép link mời')
    } catch {
      toast.error('Chưa chép được link. Bạn chọn dòng link rồi chép giúp mình.')
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mời bạn vào phòng</DialogTitle>
          <DialogDescription>
            Ai mở link này là vào thẳng phòng của bạn, không cần mã.
          </DialogDescription>
        </DialogHeader>
        <div className='flex gap-2'>
          <Input
            readOnly
            value={link}
            aria-label='Link mời'
            onFocus={(event) => event.target.select()}
            className='h-13 rounded-xl text-base md:text-base'
          />
          <Button size='xl' onClick={() => void copy()} className='px-4.5'>
            <Copy />
            Sao chép
          </Button>
        </div>
        {room.inviteCode && (
          <Button
            variant='link'
            disabled={isPending}
            onClick={() =>
              renew(undefined, {
                onSuccess: () =>
                  toast.success('Đã đổi link, link cũ hết tác dụng'),
                onError: (error) => toast.error(error.message),
              })
            }
            className='h-11 justify-self-start px-0 text-[15px] font-semibold has-[>svg]:px-0'
          >
            <RefreshCw />
            Đổi link mới, link cũ hết tác dụng
          </Button>
        )}
      </DialogContent>
    </Dialog>
  )
}
