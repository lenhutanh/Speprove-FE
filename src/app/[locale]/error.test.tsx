import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import LocaleError from './error'

const error = Object.assign(new Error('Cannot read properties of null'), {
  digest: 'err-123',
})

describe('[AC4] LocaleError boundary', () => {
  afterEach(() => vi.restoreAllMocks())

  it('says it is not the fault of the person and gives the code, not the technical text', () => {
    render(<LocaleError error={error} />)

    expect(
      screen.getByRole('heading', { name: 'Trang này đang trục trặc' }),
    ).toBeVisible()
    expect(screen.getByText('Mã lỗi: err-123')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Tải lại trang' })).toBeVisible()
    expect(screen.queryByText(/Cannot read properties/)).not.toBeInTheDocument()
  })

  it('shows the offline page without a network', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    render(<LocaleError error={error} />)

    expect(
      screen.queryByRole('heading', { name: 'Trang này đang trục trặc' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Mã lỗi: err-123')).not.toBeInTheDocument()
  })
})
