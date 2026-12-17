import { FailureNotice } from '@/features/practice/components/practice/failure-notice'
import messages from '@/messages/vi.json'
import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'

function renderNotice(props: Partial<Parameters<typeof FailureNotice>[0]>) {
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <FailureNotice code='JOB_LOST' {...props} />
    </NextIntlClientProvider>,
  )
}

describe('FailureNotice', () => {
  it('[AC13] shows the reason text and no button', () => {
    renderNotice({})

    expect(screen.getByText(messages.practice.failure.job_lost)).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('[AC18] shows the refund text when refunded', () => {
    renderNotice({ refundedAt: '2026-12-17T00:00:00Z' })

    expect(screen.getByText(messages.practice.failure.refunded)).toBeTruthy()
  })

  it('[AC13] uses the generic text for an unknown code', () => {
    renderNotice({ code: 'SOMETHING_NEW' })

    expect(screen.getByText(messages.practice.failure.generic)).toBeTruthy()
  })
})
