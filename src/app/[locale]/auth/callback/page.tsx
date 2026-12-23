'use client'

import { authApiRequest } from '@/api-requests'
import { FullPageLoading } from '@/components/shared/loading'
import { ErrorCodes } from '@/constants'
import { useAuth, useNavigate } from '@/hooks'
import route from '@/routes'
import {
  consumePendingReturnUrl,
  getLandingPath,
} from '@/utils/safe-redirect.util'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'

const oauthErrorCodes: string[] = [
  ErrorCodes.OAUTH_STATE_INVALID,
  ErrorCodes.GOOGLE_EMAIL_NOT_VERIFIED,
  ErrorCodes.GOOGLE_ACCOUNT_CONFLICT,
  ErrorCodes.GOOGLE_ACCOUNT_MISMATCH,
  ErrorCodes.GOOGLE_TOKEN_INVALID,
]

export default function AuthCallbackPage() {
  const searchParams = useSearchParams()
  const navigate = useNavigate(false)
  const hasHandled = useRef(false)
  const { setUser, clearSession } = useAuth()

  useEffect(() => {
    if (hasHandled.current) return

    hasHandled.current = true

    const syncProfile = async () => {
      const errorCode = searchParams.get('errorCode')

      if (errorCode && oauthErrorCodes.includes(errorCode)) {
        clearSession()
        navigate(`${route.login}?errorCode=${encodeURIComponent(errorCode)}`, {
          replace: true,
        })
        return
      }

      try {
        const profileRes = await authApiRequest.getMe()

        if (profileRes.success && profileRes.data) {
          setUser(profileRes.data)
          navigate(getLandingPath(profileRes.data, consumePendingReturnUrl()), {
            replace: true,
          })
          return
        }
      } catch {
        clearSession()
      }

      clearSession()
      navigate(route.login, {
        replace: true,
      })
    }

    syncProfile()
  }, [clearSession, navigate, searchParams, setUser])

  return <FullPageLoading show />
}
