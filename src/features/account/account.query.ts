import { accountApi } from '@/features/account/account.api'
import type { UpdateProfileType } from '@/features/account/account.type'
import { useMutation } from '@tanstack/react-query'

export const useUpdateProfileMutation = () => {
  return useMutation({
    mutationKey: ['update-profile'],
    mutationFn: (body: UpdateProfileType) => accountApi.updateProfile(body),
  })
}
