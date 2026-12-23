'use client'

import { failureMessageKey } from '@/features/practice/failure.constants'
import { useTranslations } from 'next-intl'

interface FailureNoticeProps {
  code?: string
  refundedAt?: string
}

export function FailureNotice({ code = '', refundedAt }: FailureNoticeProps) {
  const t = useTranslations('practice.failure')

  return (
    <>
      <span>{t(failureMessageKey(code))}</span>{' '}
      {refundedAt && <span>{t('refunded')}</span>}
    </>
  )
}
