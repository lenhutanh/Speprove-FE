'use client'

import { FullPageLoading } from '@/components/shared/loading'
import { useAuth, useNavigate } from '@/hooks'
import { usePathname } from '@/i18n/navigation'
import route from '@/routes'
import type { UserResType } from '@/types'
import { useEffect, type ReactNode } from 'react'

const OPEN_PATHS: readonly string[] = [
  route.onboarding,
  route.payment,
  route.login,
  route.register,
  route.verifyOtp,
  route.forgotPassword,
  route.resetPassword,
  route.authCallback,
]

function needsSurvey(user: UserResType | null): boolean {
  return user?.onboardedAt === null && !user.group?.permissions?.length
}

/** Shows the survey before any other page to a learner who has not answered it. */
export default function OnboardingGate({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const pathname = usePathname()
  const navigate = useNavigate(false)
  const isBlocked = needsSurvey(user) && !OPEN_PATHS.includes(pathname)

  useEffect(() => {
    if (!isBlocked) return
    // Not useSearchParams: it would make every page of the app render in the browser only
    const wanted = `${pathname}${window.location.search}`
    navigate(`${route.onboarding}?returnUrl=${encodeURIComponent(wanted)}`, {
      replace: true,
    })
  }, [isBlocked, pathname, navigate])

  return isBlocked ? <FullPageLoading show /> : children
}
