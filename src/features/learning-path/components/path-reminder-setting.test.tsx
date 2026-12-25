import { mockActivePath } from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReminderSetting } from '../learning-path.type'
import PathReminderSetting from './path-reminder-setting'

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

const NAME = 'Nhắc mình học theo lộ trình'
let reminder: ReminderSetting | null
let saved: ReminderSetting[]

const openSetting = (isPushOn = true) => {
  const path = () =>
    HttpResponse.json({ success: true, data: { ...mockActivePath, reminder } })
  server.use(
    http.get('*/v1/learning-path/me', path),
    http.put('*/v1/learning-path/reminder', async ({ request }) => {
      reminder = (await request.json()) as ReminderSetting
      saved.push(reminder)
      return path()
    }),
  )
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <PathReminderSetting isPushOn={isPushOn} />
    </QueryClientProvider>,
  )
}

describe('[learning-path-v2 AC58] PathReminderSetting', () => {
  beforeEach(() => {
    Element.prototype.hasPointerCapture = vi.fn()
    Element.prototype.scrollIntoView = vi.fn()
    reminder = { isOn: true, hour: 19 }
    saved = []
  })

  it('shows the hour, and moves it to another full hour from 6 to 22', async () => {
    openSetting()

    const hour = await screen.findByRole('combobox', { name: 'Giờ nhắc' })
    expect(hour).toHaveTextContent('19:00')
    expect(screen.queryByText(/chỉ hiện ở chuông/)).toBeNull()

    await userEvent.click(hour)
    const options = screen.getAllByRole('option').map((one) => one.textContent)
    expect([options[0], options.at(-1)]).toEqual(['6:00', '22:00'])
    await userEvent.click(screen.getByRole('option', { name: '8:00' }))

    await waitFor(() => expect(hour).toHaveTextContent('8:00'))
    expect(saved).toEqual([{ isOn: true, hour: 8 }])
  })

  it('turns reminders off and keeps the hour', async () => {
    openSetting()

    await userEvent.click(await screen.findByRole('checkbox', { name: NAME }))

    await waitFor(() => expect(saved).toEqual([{ isOn: false, hour: 19 }]))
    expect(screen.getByRole('checkbox', { name: NAME })).not.toBeChecked()
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('goes back to the saved setting when saving fails', async () => {
    openSetting()
    server.use(
      http.put('*/v1/learning-path/reminder', () =>
        HttpResponse.json({ success: false }, { status: 400 }),
      ),
    )

    await userEvent.click(await screen.findByRole('checkbox', { name: NAME }))

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(screen.getByRole('checkbox', { name: NAME })).toBeChecked()
  })

  it('says where reminders appear when push is off', async () => {
    openSetting(false)

    expect(await screen.findByText(/chỉ hiện ở chuông/)).toBeInTheDocument()
  })

  it('is not shown to someone without a path', async () => {
    reminder = null
    const asked = vi.fn()
    server.events.on('response:mocked', asked)
    openSetting()

    await waitFor(() => expect(asked).toHaveBeenCalled())
    expect(screen.queryByRole('checkbox')).toBeNull()
  })
})
