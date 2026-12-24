'use client'

import useAuth from '@/hooks/use-auth'
import useNavigate from '@/hooks/use-navigate'
import { usePathname } from '@/i18n/navigation'
import route from '@/routes'
import type { UserResType } from '@/types'
import { useEffect } from 'react'

/** For a private page: null until the profile is there, sign-in when the session has ended. */
export default function useRequiredUser(): UserResType | null {
  const { user, isLoading } = useAuth()
  const navigate = useNavigate(false)
  const pathname = usePathname()

  useEffect(() => {
    if (isLoading || user) return
    const returnUrl = encodeURIComponent(pathname + window.location.search)
    navigate(`${route.login}?returnUrl=${returnUrl}`, { replace: true })
  }, [isLoading, user, navigate, pathname])

  return user
}
