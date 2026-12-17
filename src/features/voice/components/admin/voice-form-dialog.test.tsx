import messages from '@/messages/vi.json'
import { adminAria, adminConnor, engineVoices } from '@/testing/fixtures/voice'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { VoiceFormDialog } from './voice-form-dialog'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  Element.prototype.scrollIntoView = vi.fn()
})

function renderDialog(props: Partial<Parameters<typeof VoiceFormDialog>[0]>) {
  const onOpenChange = vi.fn()
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <VoiceFormDialog open onOpenChange={onOpenChange} {...props} />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
  return { onOpenChange }
}

function useEngineVoices(data = engineVoices) {
  server.use(
    http.get('*/v1/voice/engine-voices', () =>
      HttpResponse.json({ success: true, data }),
    ),
  )
}

async function pickVoice(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) {
  await user.click(await screen.findByRole('combobox'))
  await user.click(await screen.findByText(name))
}

describe('VoiceFormDialog (add)', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lists only the engine voices that are not in the catalog', async () => {
    useEngineVoices()
    const user = userEvent.setup()
    renderDialog({})

    await user.click(await screen.findByRole('combobox'))

    expect(await screen.findByText('Sonia')).toBeInTheDocument()
    expect(screen.getByText('William')).toBeInTheDocument()
    expect(screen.queryByText('Aria')).not.toBeInTheDocument()
  })

  it('finds a voice by its accent', async () => {
    useEngineVoices()
    const user = userEvent.setup()
    renderDialog({})

    await user.click(await screen.findByRole('combobox'))
    await user.type(
      screen.getByPlaceholderText('Tìm theo tên, mã hoặc giọng vùng...'),
      'Úc',
    )

    expect(await screen.findByText('William')).toBeInTheDocument()
    expect(screen.queryByText('Sonia')).not.toBeInTheDocument()
  })

  it('fills the name from the engine voice and sends the form', async () => {
    useEngineVoices()
    let body: unknown
    server.use(
      http.post('*/v1/voice', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, data: { id: 'v9' } })
      }),
    )
    const user = userEvent.setup()
    const { onOpenChange } = renderDialog({})

    await pickVoice(user, 'Sonia')
    expect(screen.getByLabelText(/Tên giọng/)).toHaveValue('Sonia')
    await user.click(screen.getByRole('button', { name: 'Thêm giọng' }))

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(body).toEqual({
      voiceCode: 'en-GB-SoniaNeural',
      name: 'Sonia',
      speed: 1,
      pitch: 0,
    })
    expect(toast.success).toHaveBeenCalledWith(
      expect.stringContaining('Giọng đang là bản nháp'),
    )
  })

  it('asks for a voice before saving', async () => {
    useEngineVoices()
    const user = userEvent.setup()
    renderDialog({})

    await screen.findByRole('combobox')
    await user.click(screen.getByRole('button', { name: 'Thêm giọng' }))

    expect(await screen.findByText('Vui lòng chọn giọng')).toBeInTheDocument()
  })

  it('rejects a speed out of range', async () => {
    useEngineVoices()
    const user = userEvent.setup()
    renderDialog({})

    await pickVoice(user, 'Sonia')
    const speed = screen.getByLabelText(/Tốc độ/)
    await user.clear(speed)
    await user.type(speed, '3')
    await user.click(screen.getByRole('button', { name: 'Thêm giọng' }))

    expect(await screen.findByText('Tốc độ tối đa là 2')).toBeInTheDocument()
  })

  it('keeps the dialog open when the backend refuses', async () => {
    useEngineVoices()
    server.use(
      http.post('*/v1/voice', () =>
        HttpResponse.json(
          { success: false, message: 'Voice name is already used' },
          { status: 409 },
        ),
      ),
    )
    const user = userEvent.setup()
    const { onOpenChange } = renderDialog({})

    await pickVoice(user, 'Sonia')
    await user.click(screen.getByRole('button', { name: 'Thêm giọng' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Voice name is already used'),
    )
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
  })

  it('says so when every engine voice is already added', async () => {
    useEngineVoices([engineVoices[0]])
    renderDialog({})

    expect(
      await screen.findByText('Tất cả giọng của engine đã có trong danh sách'),
    ).toBeInTheDocument()
  })

  it('blocks saving when the engine voices cannot be loaded', async () => {
    server.use(
      http.get('*/v1/voice/engine-voices', () =>
        HttpResponse.json({ success: false, message: 'x' }, { status: 500 }),
      ),
    )
    renderDialog({})

    expect(
      await screen.findByText('Không tải được danh sách giọng của engine'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thêm giọng' })).toBeDisabled()
  })

  it('closes with the cancel button', async () => {
    useEngineVoices()
    const user = userEvent.setup()
    const { onOpenChange } = renderDialog({})

    await user.click(screen.getByRole('button', { name: 'Huỷ' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})

describe('VoiceFormDialog (edit)', () => {
  beforeEach(() => vi.clearAllMocks())

  it('shows the fixed fields as text and does not load the engine voices', () => {
    let requested = false
    server.use(
      http.get('*/v1/voice/engine-voices', () => {
        requested = true
        return HttpResponse.json({ success: true, data: [] })
      }),
    )
    renderDialog({ voice: adminConnor })

    expect(screen.getByText('en-IE-ConnorNeural')).toBeInTheDocument()
    expect(screen.getByText('Nam')).toBeInTheDocument()
    expect(screen.getByText('Anh-Ireland')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/Tên giọng/)).toHaveValue('Connor')
    expect(requested).toBe(false)
  })

  it('disables saving until something changed', async () => {
    const user = userEvent.setup()
    renderDialog({ voice: adminAria })

    const save = screen.getByRole('button', { name: 'Lưu thay đổi' })
    expect(save).toBeDisabled()

    await user.type(screen.getByLabelText(/Tên giọng/), '2')

    expect(save).toBeEnabled()
  })

  it('sends only the changed fields', async () => {
    let body: unknown
    server.use(
      http.put('*/v1/voice/:id', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, message: 'Saved', data: {} })
      }),
    )
    const user = userEvent.setup()
    const { onOpenChange } = renderDialog({ voice: adminAria })

    const name = screen.getByLabelText(/Tên giọng/)
    await user.clear(name)
    await user.type(name, 'Aria Two')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(body).toEqual({ name: 'Aria Two' })
    expect(toast.success).toHaveBeenCalledWith('Saved')
  })

  it('warns that the sample is rendered again when speed or pitch changes', async () => {
    const user = userEvent.setup()
    renderDialog({ voice: adminAria })

    expect(
      screen.queryByText(/Giọng đọc mẫu sẽ được tạo lại/),
    ).not.toBeInTheDocument()

    const pitch = screen.getByLabelText(/Cao độ/)
    await user.clear(pitch)
    await user.type(pitch, '5')

    expect(
      await screen.findByText(/Giọng đọc mẫu sẽ được tạo lại/),
    ).toBeInTheDocument()
  })
})
