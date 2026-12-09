'use client'

import { accountKeys, useProfileQuery } from '@/queries'
import { UserResType } from '@/types/account.type'
import { ApiResponse } from '@/types/api.type'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'

const emptySubscribe = () => () => {}

export default function useAuth() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
  const queryClient = useQueryClient()
  const { data, isLoading } = useProfileQuery(isClient)

  const user = isClient ? (data?.data ?? null) : null
  const isAuthenticated = Boolean(user)
  const loading = isClient ? isLoading : true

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
    isLoading: loading,
    setUser,
    clearSession,
  }
}
