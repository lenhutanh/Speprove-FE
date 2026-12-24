import route from '@/routes'
import {
  INVITE_PARAM,
  SYSTEM_SENDER_ID,
  VOICE_ROOM_CONFIG,
} from './voice-room.constants'
import type { ChatMessage, VoiceRoom } from './voice-room.type'

export const roomHref = (id: string) => `${route.voiceRooms}/${id}`

/** The link to share. Only the host of a private room knows its code. */
export function inviteLink(
  { id, isPrivate, inviteCode }: VoiceRoom,
  origin: string,
) {
  if (!isPrivate) return `${origin}${roomHref(id)}`
  return inviteCode
    ? `${origin}${roomHref(id)}?${INVITE_PARAM}=${inviteCode}`
    : undefined
}

/** What the server keeps with a person in the room. */
export function readProfile(metadata?: string): {
  avatar?: string | null
  isDeafened?: boolean
} {
  try {
    return JSON.parse(metadata || '{}')
  } catch {
    return {}
  }
}

export interface RoomPerson {
  id: string
  name: string
  avatar?: string | null
  isHost: boolean
  isMe: boolean
  isMuted: boolean
  isSpeaking: boolean
  /** Has turned off the sound of the room */
  isDeafened: boolean
  /** False once the host has taken the microphone away */
  maySpeak: boolean
}

export function personStatus({
  isHost,
  isMe,
  isMuted,
  isSpeaking,
}: RoomPerson): string {
  if (isHost) return isMe ? 'Chủ phòng, bạn' : 'Chủ phòng'
  if (isMe) return 'Bạn'
  if (isMuted) return 'Đã tắt micro'
  return isSpeaking ? 'Đang nói' : 'Đang nghe'
}

export interface ChatGroup {
  id: string
  isNotice: boolean
  sender: Pick<ChatMessage, 'senderId' | 'senderName' | 'senderAvatar'>
  messages: ChatMessage[]
}

/** Puts messages one person sent in a row together, so the avatar and the name appear once. */
export function groupMessages(messages: ChatMessage[]): ChatGroup[] {
  const groups: ChatGroup[] = []
  for (const message of messages) {
    const group = groups.at(-1)
    const last = group?.messages.at(-1)
    const isNotice = message.senderId === SYSTEM_SENDER_ID
    if (
      group &&
      last &&
      !isNotice &&
      last.senderId === message.senderId &&
      message.timestamp - last.timestamp <
        VOICE_ROOM_CONFIG.GROUPING_INTERVAL_MS
    ) {
      group.messages.push(message)
    } else {
      groups.push({
        id: message.id,
        isNotice,
        sender: message,
        messages: [message],
      })
    }
  }
  return groups
}
