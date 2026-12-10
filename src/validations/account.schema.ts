import {
  ACCOUNT_LIMITS,
  ACCOUNT_TAB_KEYS,
  OBJECT_ID_RULE,
  OBJECT_ID_RULE_MESSAGE,
} from '@/constants'
import { z } from 'zod'

export const accountPageSchema = z.object({
  tab: z.enum(ACCOUNT_TAB_KEYS).default('profile'),
})

export const creditLogPageSchema = accountPageSchema.extend({
  search: z.string().optional(),
  refType: z.enum(['payment', 'usage', 'refund', 'manual']).optional(),
  page: z.string().optional(),
})

export const notificationPageSchema = accountPageSchema.extend({
  unread: z.enum(['true']).optional(),
  page: z.string().optional(),
})

export const updateProfileSchema = z.object({
  avatarId: z
    .string()
    .regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE)
    .nullable()
    .optional(),
  fullName: z
    .string()
    .trim()
    .min(ACCOUNT_LIMITS.FULL_NAME_MIN)
    .max(ACCOUNT_LIMITS.FULL_NAME_MAX)
    .optional(),
})

export const selectVoiceSchema = z.object({
  selectedVoiceId: z.string().regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE),
})
