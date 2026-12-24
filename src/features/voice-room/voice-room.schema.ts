import { baseQuerySchema } from '@/validations'
import { z } from 'zod'
import {
  VOICE_ROOM_CONFIG,
  VOICE_ROOM_LEVEL,
  VOICE_ROOM_POLICY,
  VOICE_ROOM_TOPIC_TYPE,
} from './voice-room.constants'

export const roomFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Bạn đặt tên phòng nhé')
    .max(
      VOICE_ROOM_CONFIG.MAX_TITLE_LENGTH,
      `Tên phòng tối đa ${VOICE_ROOM_CONFIG.MAX_TITLE_LENGTH} ký tự`,
    ),
  topicType: z.enum(VOICE_ROOM_TOPIC_TYPE),
  level: z.enum(VOICE_ROOM_LEVEL),
  maxParticipants: z
    .number()
    .int()
    .min(VOICE_ROOM_CONFIG.MIN_PEOPLE)
    .max(VOICE_ROOM_CONFIG.MAX_PEOPLE),
  isPrivate: z.boolean(),
  welcomeMessage: z
    .string()
    .trim()
    .max(
      VOICE_ROOM_CONFIG.MAX_WELCOME_MESSAGE_LENGTH,
      `Lời chào tối đa ${VOICE_ROOM_CONFIG.MAX_WELCOME_MESSAGE_LENGTH} ký tự`,
    ),
  speakingPolicy: z.enum(VOICE_ROOM_POLICY),
  questionPinPolicy: z.enum(VOICE_ROOM_POLICY),
})

export type RoomFormValues = z.infer<typeof roomFormSchema>

export const voiceRoomListSchema = baseQuerySchema
  .pick({ page: true, limit: true, search: true })
  .extend({
    topicType: z.enum(VOICE_ROOM_TOPIC_TYPE).optional(),
    level: z.enum(VOICE_ROOM_LEVEL).optional(),
  })
