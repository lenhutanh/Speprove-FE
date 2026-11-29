'use client'

import { accountKeys, useProfileQuery } from '@/queries'
import { UserResType } from '@/types/account.type'
import { ApiResponse } from '@/types/api.type'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'

export default function useAuth() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useProfileQuery(true)

  const user = data?.data ?? null
  const isAuthenticated = Boolean(user)

  const setUser = useCallback(
    (nextUser: UserResType | null) => {
      queryClient.setQueryData<ApiResponse<UserResType> | null>(
        accountKeys.profile(),
        () => (nextUser ? { success: true, data: nextUser } : null),
      )
    },
    [queryClient],
  )

  const clearSession = useCallback(() => {
    void queryClient.cancelQueries()
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== accountKeys.profile()[0],
    })
    queryClient.setQueryData(accountKeys.profile(), null)
  }, [queryClient])

  return {
    user,
    isAuthenticated,
    isLoading,
    setUser,
    clearSession,
  }
}
