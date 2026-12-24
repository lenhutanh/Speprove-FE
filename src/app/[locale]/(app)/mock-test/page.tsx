'use client'

import MockTest from '@/features/practice/components/mock-test/mock-test'
import { isMockTestType } from '@/features/practice/mock-test.util'
import { useSearchParams } from 'next/navigation'

export default function MockTestPage() {
  const type = useSearchParams().get('type')

  return (
    <MockTest
      key={type}
      initialMode={isMockTestType(type) ? type : undefined}
    />
  )
}
