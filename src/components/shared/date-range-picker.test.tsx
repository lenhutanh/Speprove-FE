import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DateRangePicker } from './date-range-picker'

let isMobile = false

vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => isMobile }))

const monthNames = () =>
  screen.getAllByText(/^Tháng \d/).map((caption) => caption.textContent)

const openPicker = () =>
  userEvent.click(screen.getByRole('button', { name: 'Từ ngày – đến ngày' }))

describe('DateRangePicker', () => {
  beforeEach(() => {
    isMobile = false
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 23, 12) })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows this month and the one before it, with the months as numbers', async () => {
    render(<DateRangePicker value={{}} onChange={vi.fn()} />)
    await openPicker()

    expect(monthNames()).toEqual(['Tháng 11/2026', 'Tháng 12/2026'])
    expect(screen.queryByRole('button', { name: 'Xóa ngày' })).toBeNull()
  })

  it('shows only this month on a phone', async () => {
    isMobile = true
    render(<DateRangePicker value={{}} onChange={vi.fn()} />)
    await openPicker()

    expect(monthNames()).toEqual(['Tháng 12/2026'])
  })

  it('refuses a day after today', async () => {
    const onChange = vi.fn()
    render(<DateRangePicker value={{}} onChange={onChange} />)
    await openPicker()

    const dayOf = (day: number) =>
      document.querySelector<HTMLButtonElement>(
        `[data-day="${new Date(2026, 11, day).toLocaleDateString()}"]`,
      )!
    expect(dayOf(24)).toBeDisabled()
    await userEvent.click(dayOf(23))
    expect(onChange).toHaveBeenCalledTimes(1)
  })
})
