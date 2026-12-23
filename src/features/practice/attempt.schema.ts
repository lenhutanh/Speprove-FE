import { OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE } from '@/constants'
import z from 'zod'

export const createAttemptSchema = z.object({
  questionId: z.string(),
  audioFileId: z.string(),
  mockTestId: z.string().optional(),
  forecastId: z.string().optional(),
})

export const attemptQuerySchema = z.object({
  questionId: z.string(),
})

export const getLeaderboardQuerySchema = z.object({
  questionId: z.string(),
  band: z.coerce.number().int().min(6).max(8),
})

export const getWordAudioQuerySchema = z.object({
  wordIndex: z.coerce.number().int().min(0),
  voiceId: z.string().regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE),
})
