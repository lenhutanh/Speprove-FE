import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CreateRoomView from './create-room-view'

const navigate = vi.hoisted(() => vi.fn())
vi.mock('@/hooks', () => ({
  useNavigate: () => navigate,
  useRequiredUser: () => ({ id: 'an' }),
}))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})

const onCreate = vi.fn()

describe('new room', () => {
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
    server.use(
      http.post('*/v1/voice-room', async ({ request }) => {
        onCreate(await request.json())
        return HttpResponse.json({
          success: true,
          data: { room: { id: 'room-9' } },
        })
      }),
    )
    render(
      <QueryClientProvider client={new QueryClient()}>
        <CreateRoomView />
      </QueryClientProvider>,
    )
  })

  it('[AC17] opens a private room and goes in', async () => {
    await userEvent.type(screen.getByLabelText('Tên phòng'), 'Phòng của lớp')
    await userEvent.click(screen.getByRole('radio', { name: /Riêng tư/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Mở phòng' }))

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/voice-rooms/room-9', {
        replace: true,
      }),
    )
    expect(onCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Phòng của lớp',
        topicType: 'FREE_TALK',
        level: 'ALL',
        maxParticipants: 6,
        isPrivate: true,
      }),
    )
  })

  it('asks for a name first', async () => {
    await userEvent.click(screen.getByRole('button', { name: 'Mở phòng' }))

    expect(await screen.findByText('Bạn đặt tên phòng nhé')).toBeInTheDocument()
    expect(onCreate).not.toHaveBeenCalled()
  })
})
