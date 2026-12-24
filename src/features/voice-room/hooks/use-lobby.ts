import { useSocket } from '@/components/providers/socket-provider'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { VOICE_ROOM_EVENTS } from '../voice-room.constants'
import { voiceRoomKeys } from '../voice-room.query'

const LIST_EVENTS = [
  VOICE_ROOM_EVENTS.ROOM_CREATED,
  VOICE_ROOM_EVENTS.ROOM_UPDATED,
  VOICE_ROOM_EVENTS.ROOM_CLOSED,
]

/** Keeps the room list fresh while it is on the screen. */
export function useLobby() {
  const { socket, isConnected } = useSocket()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!socket || !isConnected) return

    const refresh = () =>
      void queryClient.invalidateQueries({ queryKey: voiceRoomKeys.lists() })

    socket.emit(VOICE_ROOM_EVENTS.LOBBY_JOIN)
    LIST_EVENTS.forEach((event) => socket.on(event, refresh))
    return () => {
      socket.emit(VOICE_ROOM_EVENTS.LOBBY_LEAVE)
      LIST_EVENTS.forEach((event) => socket.off(event, refresh))
    }
  }, [socket, isConnected, queryClient])
}
