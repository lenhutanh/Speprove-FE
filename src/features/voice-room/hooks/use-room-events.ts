import { useSocket } from '@/components/providers/socket-provider'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent } from 'react'
import { VOICE_ROOM_EVENTS } from '../voice-room.constants'
import { voiceRoomKeys } from '../voice-room.query'
import type { ChatMessage, PinnedQuestion, VoiceRoom } from '../voice-room.type'

export interface RoomEventHandlers {
  onMessage: (message: ChatMessage) => void
  onPersonJoined: (person: { id: string; name: string }) => void
  onPinned: (question: PinnedQuestion) => void
  onHostChanged: (host: VoiceRoom['host']) => void
  onSpeakingChanged: (userId: string, maySpeak: boolean) => void
  onRemoved: (userId: string) => void
  onClosed: () => void
}

/** Listens to a room the server has already let this person into. */
export function useRoomEvents(roomId: string, handlers: RoomEventHandlers) {
  const { socket, isConnected } = useSocket()
  const queryClient = useQueryClient()

  const refresh = useEffectEvent(
    () =>
      void queryClient.invalidateQueries({
        queryKey: voiceRoomKeys.detail(roomId),
      }),
  )
  const onMessage = useEffectEvent(handlers.onMessage)
  const onPersonJoined = useEffectEvent(handlers.onPersonJoined)
  const onPinned = useEffectEvent((question: PinnedQuestion) => {
    refresh()
    handlers.onPinned(question)
  })
  const onHostChanged = useEffectEvent((room: VoiceRoom) => {
    refresh()
    handlers.onHostChanged(room.host)
  })
  const onSpeakingChanged = useEffectEvent(handlers.onSpeakingChanged)
  const onRemoved = useEffectEvent(handlers.onRemoved)
  const onClosed = useEffectEvent(handlers.onClosed)

  useEffect(() => {
    if (!socket || !isConnected) return

    const listeners = {
      [VOICE_ROOM_EVENTS.CHAT_MESSAGE]: (message: ChatMessage) =>
        onMessage(message),
      [VOICE_ROOM_EVENTS.MEMBER_JOINED]: (person: {
        id: string
        name: string
      }) => onPersonJoined(person),
      [VOICE_ROOM_EVENTS.QUESTION_PINNED]: (question: PinnedQuestion) =>
        onPinned(question),
      [VOICE_ROOM_EVENTS.QUESTION_UNPINNED]: () => refresh(),
      [VOICE_ROOM_EVENTS.DETAILS_UPDATED]: () => refresh(),
      [VOICE_ROOM_EVENTS.HOST_TRANSFERRED]: (room: VoiceRoom) =>
        onHostChanged(room),
      [VOICE_ROOM_EVENTS.MEMBER_MUTED]: (change: {
        targetUserId: string
        canPublish: boolean
      }) => onSpeakingChanged(change.targetUserId, change.canPublish),
      [VOICE_ROOM_EVENTS.MEMBER_KICKED]: (change: { targetUserId: string }) =>
        onRemoved(change.targetUserId),
      [VOICE_ROOM_EVENTS.ROOM_CLOSED]: ({ id }: { id: string }) => {
        if (id === roomId) onClosed()
      },
    }

    // Emitted again after a lost connection, when the server has forgotten the room
    socket.emit(VOICE_ROOM_EVENTS.ROOM_JOIN, roomId)
    Object.entries(listeners).forEach(([event, listener]) =>
      socket.on(event, listener),
    )
    return () => {
      socket.emit(VOICE_ROOM_EVENTS.ROOM_LEAVE, roomId)
      Object.entries(listeners).forEach(([event, listener]) =>
        socket.off(event, listener),
      )
    }
  }, [socket, isConnected, roomId])
}
