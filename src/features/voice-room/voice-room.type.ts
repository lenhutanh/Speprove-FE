import type { PaginationMeta, UserResType } from '@/types'
import type {
  VoiceRoomLevel,
  VoiceRoomPolicy,
  VoiceRoomStatus,
  VoiceRoomTopicType,
} from './voice-room.constants'

export interface PinnedQuestion {
  questionId: string
  content: string
  part: number
  category?: string | null
  topicName?: string | null
  bulletPoints?: string[]
  parentContent?: string | null
}

export interface VoiceRoom {
  id: string
  title: string
  topicType: VoiceRoomTopicType
  level: VoiceRoomLevel
  maxParticipants: number
  isPrivate: boolean
  /** Only for the host of a private room */
  inviteCode?: string
  host: { id: string; name: string; avatar: string | null }
  status: VoiceRoomStatus
  currentParticipants: number
  speakingPolicy: VoiceRoomPolicy
  questionPinPolicy: VoiceRoomPolicy
  welcomeMessage: string | null
  pinnedQuestion?: PinnedQuestion | null
  createdAt: string
}

export interface CreateRoomBody {
  title: string
  topicType: VoiceRoomTopicType
  level: VoiceRoomLevel
  maxParticipants: number
  isPrivate: boolean
  welcomeMessage: string
}

export type UpdateRoomBody = CreateRoomBody &
  Pick<VoiceRoom, 'speakingPolicy' | 'questionPinPolicy'>

export interface JoinedRoom {
  room: VoiceRoom
  token: string
  serverUrl: string
}

/** What a person says about themselves in the profile */
export type Introduction = Required<
  Pick<UserResType, 'bio' | 'occupation' | 'interests'>
>

export interface VoiceRoomListQuery {
  page?: number
  limit?: number
  search?: string
  topicType?: VoiceRoomTopicType
  level?: VoiceRoomLevel
}

export interface VoiceRoomListResponse {
  data: VoiceRoom[]
  meta?: PaginationMeta
}

export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  senderAvatar?: string | null
  text: string
  timestamp: number
}
