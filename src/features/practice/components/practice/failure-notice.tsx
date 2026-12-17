'use client'

import { failureMessageKey } from '@/features/practice/failure.constants'
import { useTranslations } from 'next-intl'

interface FailureNoticeProps {
  code?: string
  refundedAt?: string
}

export function FailureNotice({ code, refundedAt }: FailureNoticeProps) {
  const t = useTranslations('practice.failure')

  return (
    <div className='space-y-0.5 px-3 py-3 text-sm'>
      <p className='text-destructive'>{t(failureMessageKey(code ?? ''))}</p>
      {refundedAt && (
        <p className='text-muted-foreground text-xs'>{t('refunded')}</p>
      )}
    </div>
  )
}
