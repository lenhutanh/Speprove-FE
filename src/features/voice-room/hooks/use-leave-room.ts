import { useNavigate } from '@/hooks'
import route from '@/routes'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  useCloseRoomMutation,
  useLeaveRoomMutation,
  useTransferHostMutation,
} from '../voice-room.query'

/** The ways out of a room. Each one ends at the room list. */
export function useLeaveRoom(roomId: string) {
  const navigate = useNavigate()
  const { mutateAsync: leaveRoom } = useLeaveRoomMutation(roomId)
  const { mutateAsync: closeRoom } = useCloseRoomMutation(roomId)
  const { mutateAsync: transferHost } = useTransferHostMutation(roomId)
  const [isLeaving, setIsLeaving] = useState(false)

  const exitAfter = async (action: () => Promise<unknown>) => {
    setIsLeaving(true)
    try {
      await action()
      navigate(route.voiceRooms)
    } catch (error) {
      setIsLeaving(false)
      toast.error(
        error instanceof Error ? error.message : 'Chưa rời được phòng',
      )
    }
  }

  return {
    isLeaving,
    leave: () => exitAfter(() => leaveRoom()),
    handOver: (userId: string) =>
      exitAfter(async () => {
        await transferHost(userId)
        await leaveRoom()
      }),
    end: () => exitAfter(() => closeRoom()),
  }
}

export type LeaveRoom = ReturnType<typeof useLeaveRoom>
