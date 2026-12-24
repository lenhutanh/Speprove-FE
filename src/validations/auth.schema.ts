import {
  EMAIL_RULE,
  EMAIL_RULE_MESSAGE,
  OTP_RULE,
  OTP_RULE_MESSAGE,
  OTP_TYPE,
  PASSWORD_BYTES_MESSAGE,
  PASSWORD_MAX_BYTES,
  PASSWORD_RULE,
  PASSWORD_RULE_MESSAGE,
  REQUIRED_MESSAGE,
} from '@/constants'
import { ACCOUNT_LIMITS } from '@/features/account/account.constants'
import { z } from 'zod'

const passwordFieldSchema = z
  .string()
  .min(8, PASSWORD_RULE_MESSAGE)
  .regex(PASSWORD_RULE, PASSWORD_RULE_MESSAGE)
  .refine(
    (val) => new TextEncoder().encode(val).length <= PASSWORD_MAX_BYTES,
    PASSWORD_BYTES_MESSAGE,
  )

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, REQUIRED_MESSAGE)
    .regex(EMAIL_RULE, EMAIL_RULE_MESSAGE),
  password: z.string().min(8, PASSWORD_RULE_MESSAGE),
})

export const registerSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, REQUIRED_MESSAGE)
      .regex(EMAIL_RULE, EMAIL_RULE_MESSAGE),

    fullName: z
      .string()
      .trim()
      .min(ACCOUNT_LIMITS.FULL_NAME_MIN, REQUIRED_MESSAGE)
      .max(ACCOUNT_LIMITS.FULL_NAME_MAX),

    password: passwordFieldSchema,

    confirmPassword: z.string().min(1, REQUIRED_MESSAGE),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })

export const verifyOtpSchema = z.object({
  email: z
    .string()
    .min(1, REQUIRED_MESSAGE)
    .regex(EMAIL_RULE, EMAIL_RULE_MESSAGE),
  otp: z.string().min(1, REQUIRED_MESSAGE).regex(OTP_RULE, OTP_RULE_MESSAGE),
})

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, REQUIRED_MESSAGE)
    .regex(EMAIL_RULE, EMAIL_RULE_MESSAGE),
})

export const resetPasswordSchema = z
  .object({
    newPassword: passwordFieldSchema,
    confirmPassword: z.string().min(1, REQUIRED_MESSAGE),
    resetToken: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })

export const changePasswordSchema = z
  .object({
    currentPassword: passwordFieldSchema,
    newPassword: passwordFieldSchema,
    confirmPassword: z.string().min(1, REQUIRED_MESSAGE),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })

export const setPasswordSchema = z
  .object({
    password: passwordFieldSchema,
    confirmPassword: z.string().min(1, REQUIRED_MESSAGE),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })

export const changeEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, REQUIRED_MESSAGE)
    .regex(EMAIL_RULE, EMAIL_RULE_MESSAGE),
  /** Missing for an account that signs in with Google only */
  currentPassword: z.string().min(1, REQUIRED_MESSAGE).optional(),
})

export const verifyChangeEmailSchema = verifyOtpSchema.pick({ otp: true })

export const resendOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, REQUIRED_MESSAGE)
    .regex(EMAIL_RULE, EMAIL_RULE_MESSAGE),
  type: z.enum([OTP_TYPE.REGISTER, OTP_TYPE.FORGOT_PASSWORD]),
})
