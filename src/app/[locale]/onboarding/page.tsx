import OnboardingView from '@/features/learning-path/components/onboarding/onboarding-view'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = { title: 'Khảo sát' }

export default function OnboardingPage() {
  return (
    <Suspense>
      <OnboardingView />
    </Suspense>
  )
}
