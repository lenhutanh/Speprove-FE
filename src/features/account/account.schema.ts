import { OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE } from '@/constants'
import { z } from 'zod'
import {
  ACCOUNT_LIMITS,
  ACCOUNT_TAB_KEYS,
  CLEAR_BAND_VALUE,
  ISO_DATE_PATTERN,
  PHONE_PATTERN,
} from './account.constants'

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

const targetBandSchema = z
  .number()
  .min(ACCOUNT_LIMITS.TARGET_BAND_MIN)
  .max(ACCOUNT_LIMITS.TARGET_BAND_MAX)
  .multipleOf(ACCOUNT_LIMITS.TARGET_BAND_STEP)

const isoDateSchema = z
  .string()
  .regex(ISO_DATE_PATTERN, 'Ngày thi không hợp lệ')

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
  targetBand: targetBandSchema.nullable().optional(),
  examDate: isoDateSchema.nullable().optional(),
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
  targetBand: z
    .string()
    .refine(
      (value) =>
        value === CLEAR_BAND_VALUE ||
        targetBandSchema.safeParse(Number(value)).success,
      'Band mục tiêu phải từ 4.0 đến 9.0',
    ),
  examDate: isoDateSchema.nullable(),
})

export type ProfileFormValues = z.infer<typeof profileFormSchema>
