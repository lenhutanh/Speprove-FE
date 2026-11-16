import { VoiceRoomPolicy } from '@/constants/voice-room.constant'
import { PaginationMeta } from './api.type'

export const VOICE_ROOM_STATUS = {
  ACTIVE: 'ACTIVE',
  CLOSED: 'CLOSED',
} as const

export type VoiceRoomStatus =
  (typeof VOICE_ROOM_STATUS)[keyof typeof VOICE_ROOM_STATUS]

export const VOICE_ROOM_TOPIC_TYPE = {
  PART_1: 'PART_1',
  PART_2: 'PART_2',
  PART_3: 'PART_3',
  FREE_TALK: 'FREE_TALK',
} as const

export type VoiceRoomTopicType =
  (typeof VOICE_ROOM_TOPIC_TYPE)[keyof typeof VOICE_ROOM_TOPIC_TYPE]

export const VOICE_ROOM_LEVEL = {
  ALL: 'ALL',
  BEGINNER: 'BEGINNER',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
} as const

export type VoiceRoomLevel =
  (typeof VOICE_ROOM_LEVEL)[keyof typeof VOICE_ROOM_LEVEL]

export interface VoiceRoomHost {
  id: string
  name: string
  avatar: string | null
}

export interface VoiceRoomMember {
  id: string
  name: string
  avatar?: string | null
}

export interface VoiceRoomItem {
  id: string
  title: string
  topicType: VoiceRoomTopicType
  level: VoiceRoomLevel
  maxParticipants: number
  isPrivate: boolean
  pinCode?: string | null
  host: VoiceRoomHost
  status: VoiceRoomStatus
  currentParticipants: number
  members: VoiceRoomMember[]
  speakingPolicy: VoiceRoomPolicy
  questionPinPolicy: VoiceRoomPolicy
  welcomeMessage?: string | null
  pinnedQuestion?: PinnedQuestion | null
  createdAt: string
}

export interface PinnedQuestion {
  questionId: string
  content: string
  part: number
  category?: string | null
  topicName?: string | null
  bulletPoints?: string[]
  parentContent?: string | null
  pinnedBy?: string | null
  pinnedAt?: string | null
}

export interface PinQuestionPayload {
  questionId: string
}

export interface CreateVoiceRoomPayload {
  title: string
  topicType?: VoiceRoomTopicType
  level?: VoiceRoomLevel
  maxParticipants?: number
  isPrivate?: boolean
  pinCode?: string | null
}

export interface UpdateVoiceRoomPayload {
  title?: string
  topicType?: VoiceRoomTopicType
  level?: VoiceRoomLevel
  maxParticipants?: number
  isPrivate?: boolean
  pinCode?: string | null
  speakingPolicy?: VoiceRoomPolicy
  questionPinPolicy?: VoiceRoomPolicy
  welcomeMessage?: string | null
}

export interface ParticipantActionPayload {
  targetUserId: string
}

export type TransferHostPayload = ParticipantActionPayload

export interface JoinVoiceRoomPayload {
  pinCode?: string
}

export interface JoinVoiceRoomResponse {
  room: VoiceRoomItem
  token: string
  serverUrl: string
}

export interface GetVoiceRoomsQuery {
  page?: number
  limit?: number
  search?: string
  topicType?: VoiceRoomTopicType
  level?: VoiceRoomLevel
  isPrivate?: boolean
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface VoiceRoomListResponse {
  data: VoiceRoomItem[]
  meta?: PaginationMeta
}
