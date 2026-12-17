import { ResultScoreCard } from '@/features/practice/components/mock-test-result/result-score-card'
import { MockTestResponseDto } from '@/features/practice/mock-test.type'
import messages from '@/messages/vi.json'
import { connor } from '@/testing/fixtures/voice'
import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'

const session = {
  id: 's1',
  type: 'mock_p1',
  attempts: [],
} as unknown as MockTestResponseDto

function renderCard(examinerVoice?: typeof connor) {
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <ResultScoreCard session={session} examinerVoice={examinerVoice} />
    </NextIntlClientProvider>,
  )
}

describe('ResultScoreCard', () => {
  it('names the examiner with the accent of the voice', () => {
    renderCard(connor)

    expect(screen.getByText(/Connor \(Anh-Ireland\)/)).toBeInTheDocument()
  })

  it('shows a neutral examiner when the voice is no longer listed', () => {
    renderCard()

    expect(screen.getByText(/AI Examiner/)).toBeInTheDocument()
  })
})
