import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SuccessDialog } from './success-dialog'

const navigateMock = vi.fn()

vi.mock('@/hooks', () => ({
  useNavigate: () => navigateMock,
}))

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

describe('Payment SuccessDialog', () => {
  beforeEach(() => {
    navigateMock.mockClear()
  })

  it('navigates to a safe relative returnUrl on continue', () => {
    const onClose = vi.fn()
    render(
      <SuccessDialog
        open
        points={100}
        onClose={onClose}
        returnUrl='/mock-test/session-1'
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'continue_experience' }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(navigateMock).toHaveBeenCalledWith('/mock-test/session-1')
  })

  it('falls back to home when returnUrl is an external URL', () => {
    const onClose = vi.fn()
    render(
      <SuccessDialog
        open
        points={100}
        onClose={onClose}
        returnUrl='https://evil.com/phish'
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'continue_experience' }))
    expect(navigateMock).toHaveBeenCalledWith('/')
  })
})
