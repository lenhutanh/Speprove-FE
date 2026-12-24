import { apiClient } from '@/lib/api-client'
import {
  ApiResponse,
  ChangeEmailType,
  ChangePasswordType,
  ForgotPasswordType,
  LoginBodyType,
  OtpCooldownResType,
  RegisterBodyType,
  ResendOtpBodyType,
  ResetPasswordType,
  SetPasswordType,
  UserResType,
  VerifyChangeEmailType,
  VerifyOtpBodyType,
} from '@/types'

const authApiRequest = {
  getMe: () => apiClient.get<ApiResponse<UserResType>>('/v1/account/me'),

  register: (body: RegisterBodyType) =>
    apiClient.post<ApiResponse<OtpCooldownResType>>('/v1/auth/register', body),
  resendOtp: (body: ResendOtpBodyType) =>
    apiClient.post<ApiResponse<OtpCooldownResType>>(
      '/v1/auth/resend-otp',
      body,
    ),
  login: (body: LoginBodyType) =>
    apiClient.post<ApiResponse<any>>('/v1/auth/login', body),
  verifyRegister: (body: VerifyOtpBodyType) =>
    apiClient.post<ApiResponse<any>>('/v1/auth/verify-register', body),
  logout: () => apiClient.post<ApiResponse<any>>('/v1/auth/logout'),
  forgotPassword: (body: ForgotPasswordType) =>
    apiClient.post<ApiResponse<OtpCooldownResType>>(
      '/v1/auth/forgot-password',
      body,
    ),
  verifyForgotPassword: (body: VerifyOtpBodyType) =>
    apiClient.post<ApiResponse<{ resetToken: string }>>(
      '/v1/auth/verify-forgot-password',
      body,
    ),
  resetPassword: (body: ResetPasswordType) =>
    apiClient.post<ApiResponse<any>>('/v1/auth/reset-password', body),
  changePassword: (body: ChangePasswordType) =>
    apiClient.put<ApiResponse<any>>('/v1/auth/change-password', body),
  setPassword: (body: SetPasswordType) =>
    apiClient.put<ApiResponse<any>>('/v1/auth/set-password', body),
  changeEmail: (body: ChangeEmailType) =>
    apiClient.post<ApiResponse<OtpCooldownResType>>(
      '/v1/auth/change-email',
      body,
    ),
  verifyChangeEmail: (body: VerifyChangeEmailType) =>
    apiClient.post<ApiResponse<null>>('/v1/auth/verify-change-email', body),
  generateSocketTicket: () =>
    apiClient.post<ApiResponse<{ ticket: string }>>('/v1/auth/socket-ticket'),
}

export default authApiRequest
