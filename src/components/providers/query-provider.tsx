'use client'

import { clearAuthCookies } from '@/lib/api-client'
import { isApiError } from '@/lib/api-error'
import { onSessionExpired } from '@/lib/auth-events'
import { accountKeys } from '@/queries'
import type { ApiResponse, UserResType } from '@/types'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          if (isApiError(error) && error.status >= 400 && error.status < 500) {
            return false
          }
          return failureCount < 1
        },
      },
    },
  })
}

export default function QueryProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [queryClient] = useState(createQueryClient)

  useEffect(() => {
    return onSessionExpired(async () => {
      await clearAuthCookies()
      const currentProfile =
        queryClient.getQueryData<ApiResponse<UserResType> | null>(
          accountKeys.profile(),
        )

      if (!currentProfile?.data) {
        queryClient.setQueryData(accountKeys.profile(), null)
        return
      }

      void queryClient.cancelQueries()
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== accountKeys.profile()[0],
      })
      queryClient.setQueryData(accountKeys.profile(), null)
    })
  }, [queryClient])

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}
