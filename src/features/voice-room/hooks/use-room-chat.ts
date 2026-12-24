import { useSocket } from '@/components/providers/socket-provider'
import type { UserResType } from '@/types'
import { useState } from 'react'
import { SYSTEM_SENDER_ID, VOICE_ROOM_EVENTS } from '../voice-room.constants'
import type { ChatMessage } from '../voice-room.type'

const buildMessage = (
  sender: Pick<ChatMessage, 'senderId' | 'senderName' | 'senderAvatar'>,
  text: string,
): ChatMessage => ({
  ...sender,
  id: crypto.randomUUID(),
  text,
  timestamp: Date.now(),
})

/** The messages since this person came in. The server keeps none. */
export function useRoomChat(roomId: string, user: UserResType) {
  const { socket } = useSocket()
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const receive = (message: ChatMessage) =>
    setMessages((current) => [...current, message])

  const send = (text: string) => {
    const message = buildMessage(
      {
        senderId: user.id,
        senderName: user.fullName,
        senderAvatar: user.avatarUrl,
      },
      text,
    )
    receive(message)
    socket?.emit(VOICE_ROOM_EVENTS.CHAT_SEND, { roomId, message })
  }

  const addNotice = (text: string) =>
    receive(buildMessage({ senderId: SYSTEM_SENDER_ID, senderName: '' }, text))

  return { messages, receive, send, addNotice }
}

export type RoomChat = ReturnType<typeof useRoomChat>
