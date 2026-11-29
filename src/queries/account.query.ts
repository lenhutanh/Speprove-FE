import { accountApiRequest } from '@/api-requests'
import { SelectVoiceBodyType, UpdateProfileType } from '@/types'
import { useMutation, useQuery } from '@tanstack/react-query'
import { accountKeys } from './query-keys'

export const useProfileQuery = (enabled = true) => {
  return useQuery({
    queryKey: accountKeys.profile(),
    queryFn: () => accountApiRequest.getMe(),
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  })
}

export const useUpdateProfileMutation = () => {
  return useMutation({
    mutationKey: ['update-profile'],
    mutationFn: (body: UpdateProfileType) =>
      accountApiRequest.updateProfile(body),
  })
}

export const useSelectVoiceMutation = () => {
  return useMutation({
    mutationKey: ['select-voice'],
    mutationFn: (body: SelectVoiceBodyType) =>
      accountApiRequest.selectVoice(body),
  })
}
