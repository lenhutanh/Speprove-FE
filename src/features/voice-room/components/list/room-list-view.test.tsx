import messages from '@/messages/vi.json'
import { buildFakeSocket } from '@/testing/fake-socket'
import { buildRoom } from '@/testing/fixtures/voice-room'
import { openUrl } from '@/testing/mock-url'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { VoiceRoom } from '../../voice-room.type'
import RoomListView from './room-list-view'

const mocks = vi.hoisted(() => ({
  auth: { isAuthenticated: true },
  socket: undefined as unknown,
}))
vi.mock('@/components/providers/socket-provider', () => ({
  useSocket: () => ({ socket: mocks.socket, isConnected: true }),
}))
vi.mock('@/hooks', async () => ({
  useAuth: () => mocks.auth,
  useQueryParams: (await import('@/hooks/use-query-params')).default,
  useValidatedSearchParams: (
    await import('@/hooks/use-validated-search-params')
  ).default,
}))
vi.mock('next/navigation', async () => {
  const { useMockSearchParams } = await import('@/testing/mock-url')
  return { useSearchParams: useMockSearchParams }
})
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})

const requests: URLSearchParams[] = []
let fake: ReturnType<typeof buildFakeSocket>

function openList(rooms: VoiceRoom[]) {
  server.use(
    http.get('*/v1/voice-room', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      return HttpResponse.json({ success: true, data: rooms })
    }),
  )
  render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider
        client={
          new QueryClient({ defaultOptions: { queries: { retry: false } } })
        }
      >
        <RoomListView />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

describe('list of rooms', () => {
  beforeEach(() => {
    openUrl('/voice-rooms')
    requests.length = 0
    fake = buildFakeSocket()
    mocks.socket = fake.socket
    mocks.auth.isAuthenticated = true
    Element.prototype.hasPointerCapture = vi.fn()
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('shows who opened a room and how full it is', async () => {
    openList([
      buildRoom(),
      buildRoom({
        id: 'full',
        title: 'Phòng đông',
        currentParticipants: 6,
      }),
    ])

    expect(
      await screen.findByRole('link', {
        name: 'Vào phòng Luyện Part 2 tối thứ Năm',
      }),
    ).toHaveAttribute('href', '/voice-rooms/room-1')
    expect(screen.getByText('3 trên 6 người')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Phòng đã đủ người' }),
    ).toBeDisabled()
  })

  it('[AC17] marks a private room for its host', async () => {
    openList([buildRoom({ isPrivate: true })])
    expect(
      await screen.findByRole('img', { name: 'Phòng riêng tư' }),
    ).toBeInTheDocument()
  })

  it('lets a guest look around but not open a room', async () => {
    mocks.auth.isAuthenticated = false
    openList([])

    expect(await screen.findByText('Chưa có phòng nào mở')).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: 'Mở phòng mới' }),
    ).not.toBeInTheDocument()
  })

  it('asks the server for the chosen level', async () => {
    openList([])
    await userEvent.click(
      await screen.findByRole('combobox', { name: 'Trình độ' }),
    )
    await userEvent.click(screen.getByRole('option', { name: 'Nâng cao' }))

    expect(
      await screen.findByText('Không có phòng nào khớp'),
    ).toBeInTheDocument()
    expect(requests.at(-1)?.get('level')).toBe('ADVANCED')
  })

  it('reads the list again when a room opens or closes', async () => {
    openList([])
    await screen.findByText('Chưa có phòng nào mở')

    act(() => fake.receive('voice-room:created', { id: 'room-2' }))
    await waitFor(() => expect(requests).toHaveLength(2))
  })

  it('offers another try when the list fails', async () => {
    openList([])
    server.use(
      http.get(
        '*/v1/voice-room',
        () => new HttpResponse(null, { status: 500 }),
      ),
    )
    expect(
      await screen.findByText('Chưa tải được danh sách phòng'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thử lại' })).toBeEnabled()
  })
})
