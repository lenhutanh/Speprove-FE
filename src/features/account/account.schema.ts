import { OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE } from '@/constants'
import { z } from 'zod'
import {
  ACCOUNT_LIMITS,
  ACCOUNT_TAB_KEYS,
  INTEREST_LABELS,
  type Interest,
  OCCUPATION_LABELS,
  type Occupation,
  PHONE_PATTERN,
} from './account.constants'

export const accountPageSchema = z.object({
  /** Without it phones show the list of sections, wider screens the profile */
  tab: z.enum(ACCOUNT_TAB_KEYS).optional(),
})

export const creditLogPageSchema = accountPageSchema.extend({
  refType: z
    .enum(['payment', 'usage', 'refund', 'reward', 'manual'])
    .optional(),
  page: z.string().optional(),
})

export const notificationPageSchema = accountPageSchema.extend({
  unread: z.enum(['true']).optional(),
  page: z.string().optional(),
})

const introductionShape = {
  bio: z
    .string()
    .trim()
    .max(
      ACCOUNT_LIMITS.BIO_MAX,
      `Lời giới thiệu tối đa ${ACCOUNT_LIMITS.BIO_MAX} ký tự`,
    ),
  occupation: z.enum(Object.keys(OCCUPATION_LABELS) as Occupation[]).nullable(),
  interests: z
    .array(z.enum(Object.keys(INTEREST_LABELS) as Interest[]))
    .max(ACCOUNT_LIMITS.INTERESTS_MAX),
}

const phoneValueSchema = z
  .string()
  .transform((value) => value.replace(/\s+/g, ''))
  .pipe(
    z
      .string()
      .regex(
        PHONE_PATTERN,
        'Số điện thoại cần 8–15 chữ số, có thể bắt đầu bằng +',
      ),
  )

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
  phone: phoneValueSchema.nullable().optional(),
  ...z.object(introductionShape).partial().shape,
})

export const profileFormSchema = z.object({
  avatarId: z
    .string()
    .regex(OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE)
    .nullable()
    .optional(),
  fullName: z
    .string()
    .trim()
    .min(ACCOUNT_LIMITS.FULL_NAME_MIN, 'Vui lòng nhập họ và tên')
    .max(
      ACCOUNT_LIMITS.FULL_NAME_MAX,
      `Họ và tên tối đa ${ACCOUNT_LIMITS.FULL_NAME_MAX} ký tự`,
    ),
  phone: z
    .string()
    .refine(
      (value) =>
        value.trim() === '' || PHONE_PATTERN.test(value.replace(/\s+/g, '')),
      'Số điện thoại cần 8–15 chữ số, có thể bắt đầu bằng +',
    ),
  ...introductionShape,
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>
