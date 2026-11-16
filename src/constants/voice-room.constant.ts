import { VOICE_ROOM_LEVEL, VOICE_ROOM_TOPIC_TYPE } from '@/types'

export const VOICE_ROOM_TOPIC_OPTIONS = [
  { label: 'Tự do (Free Talk)', value: VOICE_ROOM_TOPIC_TYPE.FREE_TALK },
  { label: 'IELTS Part 1', value: VOICE_ROOM_TOPIC_TYPE.PART_1 },
  { label: 'IELTS Part 2', value: VOICE_ROOM_TOPIC_TYPE.PART_2 },
  { label: 'IELTS Part 3', value: VOICE_ROOM_TOPIC_TYPE.PART_3 },
]

export const VOICE_ROOM_TOPIC_FILTER_OPTIONS = [
  { label: 'Tất cả chủ đề', value: 'ALL' },
  ...VOICE_ROOM_TOPIC_OPTIONS,
]

export const VOICE_ROOM_LEVEL_OPTIONS = [
  { label: 'Tất cả trình độ', value: VOICE_ROOM_LEVEL.ALL },
  { label: 'Cơ bản (Beginner)', value: VOICE_ROOM_LEVEL.BEGINNER },
  { label: 'Trung cấp (Intermediate)', value: VOICE_ROOM_LEVEL.INTERMEDIATE },
  { label: 'Nâng cao (Advanced)', value: VOICE_ROOM_LEVEL.ADVANCED },
]

export const VOICE_ROOM_LEVEL_FILTER_OPTIONS = [
  { label: 'Tất cả trình độ', value: 'ALL' },
  { label: 'Cơ bản (Beginner)', value: VOICE_ROOM_LEVEL.BEGINNER },
  { label: 'Trung cấp (Intermediate)', value: VOICE_ROOM_LEVEL.INTERMEDIATE },
  { label: 'Nâng cao (Advanced)', value: VOICE_ROOM_LEVEL.ADVANCED },
]

export const VOICE_ROOM_PARTICIPANT_OPTIONS = [2, 3, 4, 5, 6, 7, 8, 9, 10].map(
  (num) => ({
    label: `${num}`,
    value: num,
  }),
)

export const VOICE_ROOM_POLICY = {
  ALL: 'ALL',
  HOST_ONLY: 'HOST_ONLY',
} as const

export type VoiceRoomPolicy =
  (typeof VOICE_ROOM_POLICY)[keyof typeof VOICE_ROOM_POLICY]

export const VOICE_ROOM_POLICY_OPTIONS = [
  { label: 'Tất cả mọi người', value: VOICE_ROOM_POLICY.ALL },
  { label: 'Chỉ Host', value: VOICE_ROOM_POLICY.HOST_ONLY },
]

export const VOICE_ROOM_CONFIG = {
  MAX_WELCOME_MESSAGE_LENGTH: 300,
} as const

export const VOICE_ROOM_STORAGE_KEYS = {
  token: (roomId: string) => `voice-room-token-${roomId}`,
} as const

export const VOICE_ROOM_SOCKET_EVENTS = {
  LOBBY_JOIN: 'voice-room:lobby:join',
  LOBBY_LEAVE: 'voice-room:lobby:leave',
  ROOM_CREATED: 'voice-room:created',
  ROOM_UPDATED: 'voice-room:updated',
  ROOM_CLOSED: 'voice-room:closed',
  ROOM_JOIN: 'voice-room:room:join',
  ROOM_LEAVE: 'voice-room:room:leave',
  CHAT_SEND: 'voice-room:chat:send',
  CHAT_MESSAGE: 'voice-room:chat:message',
  MEMBER_JOINED: 'voice-room:member-joined',
  MEMBER_LEFT: 'voice-room:member-left',
  DETAILS_UPDATED: 'voice-room:details-updated',
  QUESTION_PINNED: 'voice-room:question:pinned',
  QUESTION_UNPINNED: 'voice-room:question:unpinned',
  HOST_TRANSFERRED: 'voice-room:host-transferred',
  MEMBER_MUTED: 'voice-room:member-muted',
  MEMBER_KICKED: 'voice-room:member-kicked',
} as const

export const VOICE_ROOM_CHAT_CONFIG = {
  MAX_MESSAGE_LENGTH: 500,
  GROUPING_INTERVAL_MS: 60 * 1000,
} as const

export const VOICE_ROOM_SIDEBAR_TABS = {
  CHAT: 'chat',
  MEMBERS: 'members',
  QUESTIONS: 'questions',
} as const

export type VoiceRoomSidebarTab =
  (typeof VOICE_ROOM_SIDEBAR_TABS)[keyof typeof VOICE_ROOM_SIDEBAR_TABS]
