import type { PaceOption } from '@/features/learning-path/learning-path.type'
import { mockPaceOptions } from '@/testing/fixtures/learning-path'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ScheduleNotes from './schedule-notes'

const NORMAL = 1
const FAST = 2

/** What the server says for 3 days a week: the band that each pace reaches, true when the target fits. */
const optionsOf = (...reach: (number | null | true)[]): PaceOption[] =>
  mockPaceOptions.map((option, index) => {
    const fits = reach[index] === true
    const estimate = {
      ...option.byDays[3],
      fits,
      reachableBand: fits ? null : (reach[index] as number | null),
    }
    return { ...option, byDays: { 3: estimate, 6: estimate } }
  })

function openNotes(
  options: PaceOption[],
  changes: Partial<Parameters<typeof ScheduleNotes>[0]> = {},
) {
  const onChange = vi.fn()
  render(
    <ScheduleNotes
      options={options}
      speakingBand={5}
      targetBand={7}
      studyDays={[1, 3, 5]}
      pace='NORMAL'
      onChange={onChange}
      {...changes}
    />,
  )
  return { onChange, user: userEvent.setup() }
}

const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name }))

describe('ScheduleNotes', () => {
  it('says nothing when the target fits, or when it cannot be told', () => {
    openNotes(optionsOf(true, true, true))
    const unknown = optionsOf(true, true, true)
    unknown[NORMAL].byDays[3].fits = null
    openNotes(unknown)

    expect(screen.queryByRole('status')).toBeNull()
  })

  it('[AC37] offers the band that fits, a faster pace, and to keep the target', async () => {
    const { onChange } = openNotes(optionsOf(5.5, 6, true))

    expect(screen.getByRole('status')).toHaveTextContent(
      /Mục tiêu 7\.0 hơi gấp.*bạn kịp khoảng 6\.0/,
    )
    await press('Đặt mục tiêu 6.0')
    expect(onChange).toHaveBeenLastCalledWith({ targetBand: 6 })
    await press('Đổi sang Tăng tốc, kịp 7.0')
    expect(onChange).toHaveBeenLastCalledWith({ pace: 'FAST' })

    await press('Giữ mục tiêu 7.0')
    expect(screen.queryByRole('status')).toBeNull()
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('[AC38] offers no lower target when not even half a band fits', () => {
    openNotes(optionsOf(null, null, null))

    expect(screen.getByRole('status')).toHaveTextContent(
      /luyện chắc band 5\.0 hiện tại/,
    )
    expect(screen.queryByRole('button', { name: /^Đặt mục tiêu/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /^Đổi sang/ })).toBeNull()
  })

  it('[AC50] says that 6 days of the longest sessions are dense', () => {
    const options = optionsOf(true, true, true)
    openNotes(options, { studyDays: [1, 2, 3, 4, 5, 6], pace: 'NORMAL' })
    expect(screen.queryByText(/khá dày/)).toBeNull()

    openNotes(options, {
      studyDays: [1, 2, 3, 4, 5, 6],
      pace: options[FAST].pace,
    })
    expect(screen.getByText(/khá dày/)).toBeInTheDocument()
  })
})
