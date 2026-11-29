import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import LocaleError from './error'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

describe('[AC4] LocaleError boundary', () => {
  it('renders error message, digest, and invokes reset on retry', () => {
    const reset = vi.fn()
    const error = Object.assign(new Error('Network failure'), {
      digest: 'err-123',
    })

    render(<LocaleError error={error} reset={reset} />)

    expect(screen.getByText('Network failure')).toBeTruthy()
    expect(screen.getByText('err-123')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'retry' }))
    expect(reset).toHaveBeenCalledTimes(1)
  })
})
