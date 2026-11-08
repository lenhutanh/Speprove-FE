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
    allowMemberPin: z.boolean().default(false),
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
