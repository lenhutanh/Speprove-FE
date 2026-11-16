'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  useKickParticipantMutation,
  useMuteParticipantMutation,
  useTransferHostMutation,
  useUnmuteParticipantMutation,
} from '@/queries/voice-room.query'
import { useParticipantPermissions } from '@livekit/components-react'
import { Participant } from 'livekit-client'
import { Crown, Mic, MicOff, UserMinus } from 'lucide-react'
import React, { useState } from 'react'
import { toast } from 'sonner'

interface ParticipantActionMenuProps {
  participant: Participant
  roomId: string
  isCurrentUserHost: boolean
  isTargetHost: boolean
  children: React.ReactNode
}

export const ParticipantActionMenu: React.FC<ParticipantActionMenuProps> = ({
  participant,
  roomId,
  isCurrentUserHost,
  isTargetHost,
  children,
}) => {
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false)
  const [isKickDialogOpen, setIsKickDialogOpen] = useState(false)

  const { mutateAsync: transferHost, isPending: isTransferring } =
    useTransferHostMutation()
  const { mutateAsync: muteParticipant, isPending: isMuting } =
    useMuteParticipantMutation()
  const { mutateAsync: unmuteParticipant, isPending: isUnmuting } =
    useUnmuteParticipantMutation()
  const { mutateAsync: kickParticipant, isPending: isKicking } =
    useKickParticipantMutation()

  const permissions = useParticipantPermissions({ participant })

  const canPerformActions =
    isCurrentUserHost && !participant.isLocal && !isTargetHost

  if (!canPerformActions) {
    return <>{children}</>
  }

  const participantName = participant.name || 'Thành viên'
  const canPublish = permissions?.canPublish !== false

  const handleMute = async () => {
    try {
      await muteParticipant({
        id: roomId,
        payload: { targetUserId: participant.identity },
      })
      toast.success(`Đã khóa micro của ${participantName}`)
    } catch (err: any) {
      toast.error(err?.message || 'Không thể khóa micro')
    }
  }

  const handleUnmute = async () => {
    try {
      await unmuteParticipant({
        id: roomId,
        payload: { targetUserId: participant.identity },
      })
      toast.success(`Đã mở khóa micro cho ${participantName}`)
    } catch (err: any) {
      toast.error(err?.message || 'Không thể mở khóa micro')
    }
  }

  const handleConfirmTransfer = async () => {
    try {
      await transferHost({
        id: roomId,
        payload: { targetUserId: participant.identity },
      })
      toast.success(`Đã chuyển quyền chủ phòng cho ${participantName}`)
      setIsTransferDialogOpen(false)
    } catch (err: any) {
      toast.error(err?.message || 'Không thể chuyển quyền chủ phòng')
    }
  }

  const handleConfirmKick = async () => {
    try {
      await kickParticipant({
        id: roomId,
        payload: { targetUserId: participant.identity },
      })
      toast.success(`Đã mời ${participantName} ra khỏi phòng`)
      setIsKickDialogOpen(false)
    } catch (err: any) {
      toast.error(err?.message || 'Không thể mời ra khỏi phòng')
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
        <DropdownMenuContent align='center' className='w-48'>
          {canPublish ? (
            <DropdownMenuItem
              onClick={handleMute}
              disabled={isMuting}
              className='cursor-pointer text-xs'
            >
              <MicOff className='mr-2 size-4 text-amber-500' />
              <span>Khóa micro</span>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              onClick={handleUnmute}
              disabled={isUnmuting}
              className='cursor-pointer text-xs'
            >
              <Mic className='mr-2 size-4 text-emerald-500' />
              <span>Cho phép nói</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem
            onClick={() => setIsTransferDialogOpen(true)}
            disabled={isTransferring}
            className='cursor-pointer text-xs'
          >
            <Crown className='mr-2 size-4 text-amber-500' />
            <span>Chuyển quyền chủ phòng</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            variant='destructive'
            onClick={() => setIsKickDialogOpen(true)}
            disabled={isKicking}
            className='cursor-pointer text-xs'
          >
            <UserMinus className='mr-2 size-4' />
            <span>Mời ra khỏi phòng</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog
        open={isTransferDialogOpen}
        onOpenChange={setIsTransferDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Chuyển quyền chủ phòng</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn chuyển quyền chủ phòng cho{' '}
              <strong className='text-foreground'>{participantName}</strong>?
              Sau khi chuyển, bạn sẽ trở thành thành viên thông thường.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isTransferring}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmTransfer}
              disabled={isTransferring}
            >
              {isTransferring ? 'Đang chuyển...' : 'Xác nhận chuyển'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isKickDialogOpen} onOpenChange={setIsKickDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mời ra khỏi phòng</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn mời{' '}
              <strong className='text-foreground'>{participantName}</strong> rời
              khỏi phòng không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isKicking}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmKick}
              disabled={isKicking}
              className={buttonVariants({ variant: 'destructive' })}
            >
              {isKicking ? 'Đang xử lý...' : 'Mời ra khỏi phòng'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
