import type { AccountStatusType } from '@/features/account/account.constants'
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendOtpSchema,
  resetPasswordSchema,
  setPasswordSchema,
  verifyOtpSchema,
} from '@/validations/auth.schema'
import z from 'zod'

export type GroupResType = {
  id: string
  name: string
  description?: string
  permissions: string[]
}

export type UserResType = {
  id: string
  email: string
  fullName: string
  avatarUrl?: string
  isSuperAdmin: boolean
  group: GroupResType
  status: AccountStatusType
  createdAt: string
  selectedVoiceId?: string
  balance: number
  hasPassword: boolean
  phone?: string | null
  targetBand?: number | null
  examDate?: string | null
  /** Null until the learner answered the survey */
  onboardedAt?: string | null
}

export type LoginBodyType = z.infer<typeof loginSchema>
export type RegisterBodyType = z.infer<typeof registerSchema>
export type VerifyOtpBodyType = z.infer<typeof verifyOtpSchema>
export type ResendOtpBodyType = z.infer<typeof resendOtpSchema>
export type ForgotPasswordType = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordType = z.infer<typeof resetPasswordSchema>
export type ChangePasswordType = z.infer<typeof changePasswordSchema>
export type SetPasswordType = z.infer<typeof setPasswordSchema>

export type OtpCooldownResType = {
  cooldownSeconds: number
}

export type AuthStoreType = {
  isAuthenticated: boolean
  user: UserResType | null
  loading: boolean
  setAuthenticated: (isAuthenticated: boolean) => void
  setUser: (user: UserResType | null) => void
  setLoading: (loading: boolean) => void
  logout: () => void
}
