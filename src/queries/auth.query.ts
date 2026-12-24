import { authApiRequest } from '@/api-requests'
import route from '@/routes'
import {
  ChangeEmailType,
  ChangePasswordType,
  ForgotPasswordType,
  LoginBodyType,
  RegisterBodyType,
  ResendOtpBodyType,
  ResetPasswordType,
  SetPasswordType,
  VerifyChangeEmailType,
  VerifyOtpBodyType,
} from '@/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { accountKeys } from './query-keys'

export const useProfileQuery = (enabled = true) => {
  return useQuery({
    queryKey: accountKeys.profile(),
    queryFn: () => authApiRequest.getMe(),
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export const useRegisterMutation = () => {
  return useMutation({
    mutationKey: ['register'],
    mutationFn: (body: RegisterBodyType) => authApiRequest.register(body),
  })
}

export const useResendOtpMutation = () => {
  return useMutation({
    mutationKey: ['resend-otp'],
    mutationFn: (body: ResendOtpBodyType) => authApiRequest.resendOtp(body),
  })
}

export const useLoginMutation = () => {
  return useMutation({
    mutationKey: ['login'],
    mutationFn: (body: LoginBodyType) => authApiRequest.login(body),
  })
}

export const useVerifyRegisterMutation = () => {
  return useMutation({
    mutationKey: ['verify-register'],
    mutationFn: (body: VerifyOtpBodyType) =>
      authApiRequest.verifyRegister(body),
  })
}

export const useVerifyForgotPasswordMutation = () => {
  return useMutation({
    mutationKey: ['verify-forgot-password'],
    mutationFn: (body: VerifyOtpBodyType) =>
      authApiRequest.verifyForgotPassword(body),
  })
}

export const useLogoutMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => authApiRequest.logout(),
    onSettled: () => {
      void queryClient.cancelQueries()
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== accountKeys.profile()[0],
      })
      queryClient.setQueryData(accountKeys.profile(), null)
      window.location.href = route.home
    },
  })
}

export const useForgotPasswordMutation = () => {
  return useMutation({
    mutationKey: ['forgot-password'],
    mutationFn: (body: ForgotPasswordType) =>
      authApiRequest.forgotPassword(body),
  })
}

export const useResetPasswordMutation = () => {
  return useMutation({
    mutationKey: ['reset-password'],
    mutationFn: (body: ResetPasswordType) => authApiRequest.resetPassword(body),
  })
}

export const useChangePasswordMutation = () => {
  return useMutation({
    mutationKey: ['change-password'],
    mutationFn: (body: ChangePasswordType) =>
      authApiRequest.changePassword(body),
  })
}

export const useSetPasswordMutation = () => {
  return useMutation({
    mutationKey: ['set-password'],
    mutationFn: (body: SetPasswordType) => authApiRequest.setPassword(body),
  })
}

export const useChangeEmailMutation = () => {
  return useMutation({
    mutationKey: ['change-email'],
    mutationFn: (body: ChangeEmailType) => authApiRequest.changeEmail(body),
  })
}

export const useVerifyChangeEmailMutation = () => {
  return useMutation({
    mutationKey: ['verify-change-email'],
    mutationFn: (body: VerifyChangeEmailType) =>
      authApiRequest.verifyChangeEmail(body),
  })
}

export const useGenerateSocketTicketMutation = () => {
  return useMutation({
    mutationKey: ['generate-socket-ticket'],
    mutationFn: () => authApiRequest.generateSocketTicket(),
  })
}
