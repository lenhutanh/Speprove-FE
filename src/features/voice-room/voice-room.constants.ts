export const VOICE_ROOM_STATUS = {
  ACTIVE: 'ACTIVE',
  CLOSED: 'CLOSED',
} as const

export type VoiceRoomStatus =
  (typeof VOICE_ROOM_STATUS)[keyof typeof VOICE_ROOM_STATUS]

export const VOICE_ROOM_TOPIC_TYPE = {
  FREE_TALK: 'FREE_TALK',
  PART_1: 'PART_1',
  PART_2: 'PART_2',
  PART_3: 'PART_3',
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

export const VOICE_ROOM_POLICY = {
  ALL: 'ALL',
  HOST_ONLY: 'HOST_ONLY',
} as const

export type VoiceRoomPolicy =
  (typeof VOICE_ROOM_POLICY)[keyof typeof VOICE_ROOM_POLICY]

const toOptions = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }))

export const TOPIC_LABELS: Record<VoiceRoomTopicType, string> = {
  FREE_TALK: 'Tự do',
  PART_1: 'IELTS Part 1',
  PART_2: 'IELTS Part 2',
  PART_3: 'IELTS Part 3',
}

export const LEVEL_LABELS: Record<VoiceRoomLevel, string> = {
  ALL: 'Mọi trình độ',
  BEGINNER: 'Cơ bản',
  INTERMEDIATE: 'Trung cấp',
  ADVANCED: 'Nâng cao',
}

export const TOPIC_OPTIONS = toOptions(TOPIC_LABELS)
export const LEVEL_OPTIONS = toOptions(LEVEL_LABELS)
export const POLICY_OPTIONS = toOptions<VoiceRoomPolicy>({
  ALL: 'Mọi người',
  HOST_ONLY: 'Chỉ chủ phòng',
})

export const VOICE_ROOM_CONFIG = {
  MIN_PEOPLE: 2,
  MAX_PEOPLE: 10,
  DEFAULT_PEOPLE: 6,
  MAX_TITLE_LENGTH: 100,
  MAX_WELCOME_MESSAGE_LENGTH: 300,
  MAX_MESSAGE_LENGTH: 500,
  /** Messages of one person this close to each other share one name and avatar */
  GROUPING_INTERVAL_MS: 60_000,
} as const

/** Carries the invite code of a private room in its link. */
export const INVITE_PARAM = 'invite'

export const VOICE_ROOM_EVENTS = {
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
  DETAILS_UPDATED: 'voice-room:details-updated',
  QUESTION_PINNED: 'voice-room:question:pinned',
  QUESTION_UNPINNED: 'voice-room:question:unpinned',
  HOST_TRANSFERRED: 'voice-room:host-transferred',
  MEMBER_MUTED: 'voice-room:member-muted',
  MEMBER_KICKED: 'voice-room:member-kicked',
} as const

/** The sender of messages written by the server, such as the greeting. */
export const SYSTEM_SENDER_ID = 'system'
