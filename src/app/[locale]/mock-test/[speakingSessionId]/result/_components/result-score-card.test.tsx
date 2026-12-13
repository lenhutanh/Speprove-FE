import messages from '@/messages/vi.json'
import { connor } from '@/testing/fixtures/voice'
import { SpeakingSessionResponseDto } from '@/types'
import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { ResultScoreCard } from './result-score-card'

const session = {
  id: 's1',
  type: 'mock_p1',
  attempts: [],
} as unknown as SpeakingSessionResponseDto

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
