import messages from '@/messages/vi.json'
import { aria, connor } from '@/testing/fixtures/voice'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import VoiceSettingTab from './voice-setting-tab'

const currentUser = { id: 'u1', selectedVoiceId: '' }

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: currentUser, setUser: vi.fn() }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

function renderTab() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <VoiceSettingTab />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

describe('VoiceSettingTab', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
    currentUser.selectedVoiceId = connor.id
  })

  it('groups the voices by accent name and shows their gender', async () => {
    renderTab()

    expect(
      await screen.findByRole('radiogroup', { name: 'Anh-Mỹ' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('radiogroup', { name: 'Anh-Ireland' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Nữ, mặc định')).toBeInTheDocument()
    expect(screen.getByText('Nam')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the default voice and says the chosen one is unavailable', async () => {
    currentUser.selectedVoiceId = '6a39327951e4e740bc28e999'
    renderTab()

    expect(await screen.findByRole('status')).toHaveTextContent(
      'đang dùng giọng mặc định',
    )
    expect(screen.getByRole('radio', { checked: true })).toHaveAttribute(
      'value',
      aria.id,
    )
  })

  it('says so when a sample cannot be fetched', async () => {
    server.use(
      http.get('*/v1/voice/:id/sample-audio', () =>
        HttpResponse.json({ success: false }, { status: 503 }),
      ),
    )
    renderTab()
    await screen.findByText(aria.name)

    await userEvent.click(
      screen.getAllByRole('button', { name: /Nghe thử giọng/ })[0],
    )

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(messages.voice.sample_error),
    )
  })

  it('reloads the voice list when selecting a voice fails', async () => {
    let listRequests = 0
    server.use(
      http.get('*/v1/voice', () => {
        listRequests += 1
        return HttpResponse.json({
          success: true,
          data: listRequests === 1 ? [aria, connor] : [aria],
        })
      }),
      http.put('*/v1/account/select-voice', () =>
        HttpResponse.json({ success: false }, { status: 404 }),
      ),
    )
    currentUser.selectedVoiceId = aria.id
    renderTab()

    await userEvent.click(await screen.findByText(connor.name))

    await waitFor(() =>
      expect(screen.queryByText(connor.name)).not.toBeInTheDocument(),
    )
  })

  it('offers a retry when the list cannot be loaded', async () => {
    server.use(
      http.get(
        '*/v1/voice',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderTab()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )

    expect(await screen.findByText(aria.name)).toBeInTheDocument()
  })
})
