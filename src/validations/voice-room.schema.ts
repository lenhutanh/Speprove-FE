import {
  VOICE_ROOM_CONFIG,
  VOICE_ROOM_POLICY,
  VoiceRoomPolicy,
} from '@/constants/voice-room.constant'
import {
  VOICE_ROOM_LEVEL,
  VOICE_ROOM_TOPIC_TYPE,
  VoiceRoomLevel,
  VoiceRoomTopicType,
} from '@/types'
import { z } from 'zod'
import { baseQuerySchema } from './base.query'

export const createVoiceRoomFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tiêu đề phòng')
      .max(100, 'Tiêu đề không được vượt quá 100 ký tự'),
    topicType: z
      .enum(
        Object.values(VOICE_ROOM_TOPIC_TYPE) as [
          VoiceRoomTopicType,
          ...VoiceRoomTopicType[],
        ],
      )
      .default(VOICE_ROOM_TOPIC_TYPE.FREE_TALK),
    level: z
      .enum(
        Object.values(VOICE_ROOM_LEVEL) as [
          VoiceRoomLevel,
          ...VoiceRoomLevel[],
        ],
      )
      .default(VOICE_ROOM_LEVEL.ALL),
    maxParticipants: z.coerce.number().int().min(2).max(10).default(2),
    isPrivate: z.boolean().default(false),
    pinCode: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      if (!data.isPrivate) return true
      return !!data.pinCode && /^\d{6}$/.test(data.pinCode)
    },
    {
      message: 'Mã PIN bảo mật phải gồm đúng 6 chữ số',
      path: ['pinCode'],
    },
  )

export type CreateVoiceRoomFormValues = z.infer<
  typeof createVoiceRoomFormSchema
>

export const roomSettingsFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tiêu đề phòng')
      .max(100, 'Tiêu đề không được vượt quá 100 ký tự'),
    topicType: z
      .enum(
        Object.values(VOICE_ROOM_TOPIC_TYPE) as [
          VoiceRoomTopicType,
          ...VoiceRoomTopicType[],
        ],
      )
      .default(VOICE_ROOM_TOPIC_TYPE.FREE_TALK),
    level: z
      .enum(
        Object.values(VOICE_ROOM_LEVEL) as [
          VoiceRoomLevel,
          ...VoiceRoomLevel[],
        ],
      )
      .default(VOICE_ROOM_LEVEL.ALL),
    maxParticipants: z.coerce.number().int().min(2).max(10).default(2),
    isPrivate: z.boolean().default(false),
    pinCode: z.string().optional().nullable(),
    isWelcomeEnabled: z.boolean().default(false),
    welcomeMessage: z
      .string()
      .trim()
      .max(
        VOICE_ROOM_CONFIG.MAX_WELCOME_MESSAGE_LENGTH,
        `Lời chào tối đa ${VOICE_ROOM_CONFIG.MAX_WELCOME_MESSAGE_LENGTH} ký tự`,
      )
      .optional()
      .nullable(),
    questionPinPolicy: z
      .enum(
        Object.values(VOICE_ROOM_POLICY) as [
          VoiceRoomPolicy,
          ...VoiceRoomPolicy[],
        ],
      )
      .default(VOICE_ROOM_POLICY.HOST_ONLY),
    speakingPolicy: z
      .enum(
        Object.values(VOICE_ROOM_POLICY) as [
          VoiceRoomPolicy,
          ...VoiceRoomPolicy[],
        ],
      )
      .default(VOICE_ROOM_POLICY.ALL),
  })
  .refine(
    (data) => {
      if (!data.isPrivate) return true
      return !!data.pinCode && /^\d{6}$/.test(data.pinCode)
    },
    {
      message: 'Mã PIN bảo mật phải gồm đúng 6 chữ số',
      path: ['pinCode'],
    },
  )

export type RoomSettingsFormValues = z.infer<typeof roomSettingsFormSchema>

export const voiceRoomListQuerySchema = baseQuerySchema.extend({
  topicType: z
    .enum(
      Object.values(VOICE_ROOM_TOPIC_TYPE) as [
        VoiceRoomTopicType,
        ...VoiceRoomTopicType[],
      ],
    )
    .optional(),
  level: z
    .enum(
      Object.values(VOICE_ROOM_LEVEL) as [VoiceRoomLevel, ...VoiceRoomLevel[]],
    )
    .optional(),
})

export type VoiceRoomListQueryType = z.infer<typeof voiceRoomListQuerySchema>
