'use client'

import { FullPageLoading } from '@/components/shared/loading'
import { useNavigate, useRequiredUser } from '@/hooks'
import route from '@/routes'
import type { UserResType } from '@/types'
import { getSafeReturnPath } from '@/utils/safe-redirect.util'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import SurveyWizard from './survey-wizard'

function Survey({ user }: { user: UserResType }) {
  const returnPath = getSafeReturnPath(useSearchParams().get('returnUrl'))
  const nextHref = returnPath === route.home ? route.learningPath : returnPath
  const navigate = useNavigate(false)
  // Only on opening: the wizard still has the test to offer once the answers are saved
  const [wasAnswered] = useState(Boolean(user.onboardedAt))

  useEffect(() => {
    if (wasAnswered) navigate(nextHref, { replace: true })
  }, [wasAnswered, navigate, nextHref])

  if (wasAnswered) return <FullPageLoading show />
  return <SurveyWizard profile={user} nextHref={nextHref} />
}

export default function OnboardingView() {
  const user = useRequiredUser()
  return user ? <Survey user={user} /> : <FullPageLoading show />
}
