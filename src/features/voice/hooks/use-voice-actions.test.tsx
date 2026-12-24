import { ErrorCodes } from '@/constants'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { VOICE_STATUS } from '../voice.constants'
import type { AdminVoiceType } from '../voice.type'
import { useVoiceActions, VOICE_ACTION } from './use-voice-actions'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const voice: AdminVoiceType = {
  id: 'v1',
  name: 'Aria',
  voiceCode: 'en-US-AriaNeural',
  gender: 'FEMALE',
  locale: 'en-US',
  isDefault: false,
  status: VOICE_STATUS.ACTIVE,
  speed: 1,
  pitch: 0,
  createdAt: '',
  updatedAt: '',
}

function renderActions() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(() => useVoiceActions(), { wrapper })
}

describe('useVoiceActions', () => {
  beforeEach(() => vi.clearAllMocks())

  it('is closed until an action is requested', () => {
    const { result } = renderActions()
    expect(result.current.confirmProps.open).toBe(false)
  })

  it.each([
    [VOICE_ACTION.ENABLE, 'Kích hoạt giọng Aria?'],
    [VOICE_ACTION.DISABLE, 'Tạm dừng giọng Aria?'],
    [VOICE_ACTION.MAKE_DEFAULT, 'Đặt Aria làm giọng mặc định?'],
  ] as const)('asks to confirm %s', (action, title) => {
    const { result } = renderActions()

    act(() => result.current.request(action, voice))

    expect(result.current.confirmProps.open).toBe(true)
    expect(result.current.confirmProps.title).toBe(title)
  })

  it('sends nothing when the confirm is cancelled', () => {
    let called = false
    server.use(
      http.put('*/v1/voice/:id/status', () => {
        called = true
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    const { result } = renderActions()

    act(() => result.current.request(VOICE_ACTION.DISABLE, voice))
    act(() => result.current.confirmProps.onOpenChange(false))

    expect(result.current.confirmProps.open).toBe(false)
    expect(called).toBe(false)
  })

  it.each([
    [VOICE_ACTION.ENABLE, 'ACTIVE', 'Đã kích hoạt giọng Aria'],
    [VOICE_ACTION.DISABLE, 'INACTIVE', 'Đã tạm dừng giọng Aria'],
  ] as const)('sends the status of %s', async (action, status, text) => {
    let body: unknown
    server.use(
      http.put('*/v1/voice/:id/status', async ({ request }) => {
        body = await request.json()
        return HttpResponse.json({ success: true, message: 'Done', data: {} })
      }),
    )
    const { result } = renderActions()

    act(() => result.current.request(action, voice))
    await act(() => result.current.confirmProps.onConfirm())

    expect(body).toEqual({ status })
    expect(toast.success).toHaveBeenCalledWith(text)
    expect(result.current.confirmProps.open).toBe(false)
  })

  it('makes the voice the default', async () => {
    let called = ''
    server.use(
      http.put('*/v1/voice/:id/default', ({ params }) => {
        called = String(params.id)
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    const { result } = renderActions()

    act(() => result.current.request(VOICE_ACTION.MAKE_DEFAULT, voice))
    await act(() => result.current.confirmProps.onConfirm())

    await waitFor(() => expect(called).toBe('v1'))
    expect(toast.success).toHaveBeenCalledWith('Aria là giọng mặc định')
  })

  it('says why the default voice cannot be paused', async () => {
    server.use(
      http.put('*/v1/voice/:id/status', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'Make another voice the default',
            errorCode: ErrorCodes.BAD_REQUEST,
          },
          { status: 400 },
        ),
      ),
    )
    const { result } = renderActions()

    act(() => result.current.request(VOICE_ACTION.DISABLE, voice))
    await act(() => result.current.confirmProps.onConfirm())

    expect(toast.error).toHaveBeenCalledWith(
      'Đây là giọng mặc định. Đặt giọng khác làm mặc định trước đã.',
    )
    expect(result.current.confirmProps.open).toBe(false)
  })
})
