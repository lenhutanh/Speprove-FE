import { ErrorCodes } from '@/constants'
import { useAppPreference } from '@/store'
import { buildFakeSocket } from '@/testing/fake-socket'
import { buildRoom, mockPinned } from '@/testing/fixtures/voice-room'
import { openUrl } from '@/testing/mock-url'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConnectionState, DisconnectReason } from 'livekit-client'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { VoiceRoom } from '../../voice-room.type'
import VoiceRoomView from './voice-room-view'

interface FakeParticipant {
  identity: string
  name: string
  isLocal: boolean
  isMicrophoneEnabled: boolean
  isSpeaking: boolean
  metadata: string
  permissions: { canPublish: boolean }
}

interface LiveKitProps {
  audio: boolean
  options: {
    audioCaptureDefaults: { deviceId?: string }
    audioOutput: { deviceId?: string }
  }
  onDisconnected: (reason?: number) => void
  children: ReactNode
}

const mocks = vi.hoisted(() => ({
  userId: 'an',
  socket: undefined as unknown,
  participants: [] as unknown[],
  liveKit: {} as unknown,
  local: {
    metadata: '{"avatar":"an.png"}',
    setMicrophoneEnabled: vi.fn(async () => {}),
    setMetadata: vi.fn(async () => {}),
  },
  isMicrophoneEnabled: true,
  canPublish: true,
  navigate: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() },
}))

vi.mock('@livekit/components-react', () => ({
  LiveKitRoom: (props: LiveKitProps) => {
    mocks.liveKit = props
    return props.children
  },
  RoomAudioRenderer: ({
    muted,
    volume,
  }: {
    muted: boolean
    volume: number
  }) => <i data-testid='room-sound' data-muted={muted} data-volume={volume} />,
  useParticipants: () => mocks.participants,
  useConnectionState: () => ConnectionState.Connected,
  useLocalParticipant: () => ({
    localParticipant: mocks.local,
    isMicrophoneEnabled: mocks.isMicrophoneEnabled,
  }),
  useLocalParticipantPermissions: () => ({ canPublish: mocks.canPublish }),
}))
vi.mock('@/components/providers/socket-provider', () => ({
  useSocket: () => ({ socket: mocks.socket, isConnected: true }),
}))
vi.mock('@/hooks', () => ({
  useNavigate: () => mocks.navigate,
  useRequiredUser: () => ({ id: mocks.userId, fullName: mocks.userId }),
}))
vi.mock('@/hooks/use-mobile', () => ({ useIsMobile: () => false }))
vi.mock('./question-picker', () => ({
  QuestionPicker: ({ onPin }: { onPin: (id: string | null) => void }) => (
    <>
      <button onClick={() => onPin('card-2')}>Ghim card-2</button>
      <button onClick={() => onPin(null)}>Bỏ ghim</button>
    </>
  ),
}))
vi.mock('@/features/vocabulary/components/vocabulary-item', () => ({
  default: ({ vocabulary }: { vocabulary: { text: string } }) => (
    <p>{vocabulary.text}</p>
  ),
}))
vi.mock('next/navigation', async () => {
  const { useMockSearchParams } = await import('@/testing/mock-url')
  return {
    useParams: () => ({ roomId: 'room-1' }),
    useSearchParams: useMockSearchParams,
  }
})
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})
vi.mock('sonner', () => ({ toast: mocks.toast }))

const ok = (data?: unknown) => HttpResponse.json({ success: true, data })
const liveKit = () => mocks.liveKit as LiveKitProps
const calls = vi.fn()
let fake: ReturnType<typeof buildFakeSocket>

const person = (
  identity: string,
  name: string,
  changes: Partial<FakeParticipant> = {},
): FakeParticipant => ({
  identity,
  name,
  isLocal: identity === mocks.userId,
  isMicrophoneEnabled: true,
  isSpeaking: false,
  metadata: '',
  permissions: { canPublish: true },
  ...changes,
})

const openAs = (userId: string, changes: Partial<VoiceRoom> = {}) => {
  mocks.userId = userId
  mocks.participants = [
    person('an', 'An'),
    person('ha', 'Hà'),
    person('minh', 'Minh', { permissions: { canPublish: false } }),
  ]
  const room = buildRoom(changes)
  server.use(
    http.post('*/v1/voice-room/:id/join', async ({ request }) => {
      calls('join', await request.json())
      return ok({ room, token: 'token', serverUrl: 'wss://livekit.test' })
    }),
    http.get('*/v1/voice-room/:id', () => ok(room)),
    http.all('*/v1/voice-room/:id/:action', async ({ request, params }) => {
      if (params.action === 'join') return
      calls(params.action, await request.json().catch(() => undefined))
      return ok()
    }),
    http.delete('*/v1/voice-room/:id', () => {
      calls('close')
      return ok()
    }),
    http.get('*/v1/vocabulary', () => ok([{ id: 'w1', text: 'stranded' }])),
  )
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <VoiceRoomView />
    </QueryClientProvider>,
  )
}

const refuseEntry = (status: number, errorCode: string) => {
  openAs('ha')
  server.use(
    http.post('*/v1/voice-room/:id/join', () =>
      HttpResponse.json({ success: false, errorCode }, { status }),
    ),
  )
}

const press = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))

beforeEach(() => {
  vi.clearAllMocks()
  openUrl('/voice-rooms/room-1')
  fake = buildFakeSocket()
  mocks.socket = fake.socket
  mocks.isMicrophoneEnabled = true
  mocks.canPublish = true
  Element.prototype.scrollTo = vi.fn()
  useAppPreference.setState({
    deviceId: 'mic-2',
    speakerId: 'speaker-2',
    volume: 0.8,
  })
})

describe('way into a room', () => {
  it('[AC17] brings the code of the link and listens only once it is in', async () => {
    openUrl('/voice-rooms/room-1?invite=k7Qm2x')
    openAs('ha')

    expect(
      await screen.findByRole('heading', { name: 'Luyện Part 2 tối thứ Năm' }),
    ).toBeInTheDocument()
    expect(calls).toHaveBeenCalledWith('join', { inviteCode: 'k7Qm2x' })
    expect(fake.sent).toContainEqual(['voice-room:room:join', 'room-1'])
  })

  it.each([
    ['Phòng vừa đủ người', 409, ErrorCodes.VOICE_ROOM_FULL],
    ['Bạn đã được mời ra khỏi phòng', 403, ErrorCodes.VOICE_ROOM_REMOVED],
    [
      'Phòng này chỉ vào bằng link mời',
      403,
      ErrorCodes.VOICE_ROOM_INVITE_INVALID,
    ],
    ['Phòng này đã kết thúc', 404, ErrorCodes.NOT_FOUND],
  ])('says "%s"', async (title, status, errorCode) => {
    refuseEntry(status, errorCode)

    expect(
      await screen.findByRole('heading', { name: title }),
    ).toBeInTheDocument()
    expect(fake.sent).toEqual([])
  })

  it('tells an old link from a missing one', async () => {
    openUrl('/voice-rooms/room-1?invite=old')
    refuseEntry(403, ErrorCodes.VOICE_ROOM_INVITE_INVALID)

    expect(
      await screen.findByRole('heading', { name: 'Link mời này hết tác dụng' }),
    ).toBeInTheDocument()
  })

  it('[AC22] uses the microphone, the speaker and the volume of the settings', async () => {
    openAs('ha')
    await screen.findByRole('heading', { name: 'Luyện Part 2 tối thứ Năm' })

    expect(liveKit().options.audioCaptureDefaults.deviceId).toBe('mic-2')
    expect(liveKit().options.audioOutput.deviceId).toBe('speaker-2')
    expect(screen.getByTestId('room-sound')).toHaveAttribute(
      'data-volume',
      '0.8',
    )
    expect(liveKit().audio).toBe(true)
  })
})

describe('people on the stage', () => {
  it('[AC19] lets the host take the microphone away and give it back', async () => {
    openAs('an')
    await press('Hà, Đang nghe')
    await press('Tắt micro')
    await waitFor(() =>
      expect(calls).toHaveBeenCalledWith('mute-participant', {
        targetUserId: 'ha',
      }),
    )

    await press('Minh, Đang nghe')
    await press('Cho nói lại')
    await waitFor(() =>
      expect(calls).toHaveBeenCalledWith('unmute-participant', {
        targetUserId: 'minh',
      }),
    )
  })

  it('[AC18] [AC19] asks before a person is removed', async () => {
    openAs('an')
    await press('Hà, Đang nghe')
    await press('Mời ra khỏi phòng')

    const dialog = await screen.findByRole('alertdialog', {
      name: 'Mời Hà ra khỏi phòng?',
    })
    expect(calls).not.toHaveBeenCalledWith(
      'kick-participant',
      expect.anything(),
    )
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Mời ra' }),
    )
    await waitFor(() =>
      expect(calls).toHaveBeenCalledWith('kick-participant', {
        targetUserId: 'ha',
      }),
    )
  })

  it('[AC19] hands the room over after a question', async () => {
    openAs('an')
    await press('Hà, Đang nghe')
    await press('Nhường quyền chủ phòng')
    await press('Nhường quyền')

    await waitFor(() =>
      expect(calls).toHaveBeenCalledWith('transfer-host', {
        targetUserId: 'ha',
      }),
    )
  })

  it('[AC19] introduces a person to everyone, without control over them', async () => {
    openAs('ha')
    server.use(
      http.get('*/v1/voice-room/:id/participants/:userId', ({ params }) =>
        ok(
          params.userId === 'minh'
            ? {
                occupation: 'STUDENT',
                interests: ['TRAVEL', 'MOVIES'],
                bio: 'Mình hay run khi nói Part 2.',
              }
            : { occupation: null, interests: [], bio: null },
        ),
      ),
    )

    await press('Minh, Đang nghe')
    const card = await screen.findByRole('dialog', { name: 'Minh' })
    expect(await within(card).findByText('Sinh viên')).toBeInTheDocument()
    expect(card).toHaveTextContent('Thích du lịch, phim ảnh')
    expect(card).toHaveTextContent('Mình hay run khi nói Part 2.')
    expect(within(card).queryByRole('button')).toBeNull()

    await press('An, Chủ phòng')
    expect(
      await screen.findByText('An chưa giới thiệu gì.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hà, Bạn' })).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'Cài đặt phòng' }),
    ).not.toBeInTheDocument()
  })

  it('[AC17] hides the invitation from a member of a private room', async () => {
    openAs('ha', { isPrivate: true })
    await screen.findByText('An')

    expect(
      screen.queryByRole('button', { name: /Mời/ }),
    ).not.toBeInTheDocument()
  })
})

describe('chat', () => {
  const openChat = async () => {
    openAs('ha')
    await userEvent.click(
      await screen.findByRole('tab', { name: 'Trò chuyện' }),
    )
    return screen.getByRole('textbox', { name: 'Tin nhắn' })
  }

  it('sends with Enter and starts a new line with Shift and Enter', async () => {
    const input = await openChat()
    await userEvent.type(input, 'Chào{Shift>}{Enter}{/Shift}cả nhà{Enter}')

    expect(fake.sent).toContainEqual([
      'voice-room:chat:send',
      {
        roomId: 'room-1',
        message: expect.objectContaining({
          text: 'Chào\ncả nhà',
          senderId: 'ha',
        }),
      },
    ])
    expect(input).toHaveValue('')
    expect(screen.getByRole('log')).toHaveTextContent('cả nhà')
  })

  it('counts what came in while another tab was open', async () => {
    openAs('ha')
    await screen.findByText('An')
    act(() => {
      fake.receive('voice-room:member-joined', { id: 'trang', name: 'Trang' })
      fake.receive('voice-room:chat:message', {
        id: 'm1',
        senderId: 'an',
        senderName: 'An',
        text: 'Hello',
        timestamp: 1,
      })
    })

    const tab = screen.getByRole('tab', { name: /Trò chuyện/ })
    expect(tab).toHaveTextContent('1 tin chưa đọc')
    await userEvent.click(tab)
    expect(tab).not.toHaveTextContent('chưa đọc')
    expect(screen.getByText('Trang đã vào phòng')).toBeInTheDocument()
  })
})

describe('pinned question', () => {
  it('[AC21] shows its points and words, and lets the host pin another one', async () => {
    openAs('an', { pinnedQuestion: mockPinned })

    expect(
      await screen.findByRole('heading', { name: mockPinned.content }),
    ).toBeInTheDocument()
    expect(screen.getByText('Where you were going')).toBeInTheDocument()
    expect(await screen.findByText('stranded')).toBeInTheDocument()

    await press('Ghim câu khác')
    await press('Ghim card-2')
    await waitFor(() =>
      expect(calls).toHaveBeenCalledWith('pin-question', {
        questionId: 'card-2',
      }),
    )
    expect(mocks.toast.success).toHaveBeenCalledWith(
      'Đã ghim câu mới cho cả phòng',
    )
  })

  it('[AC21] is chosen by the host only, unless the room allows everyone', async () => {
    openAs('ha')
    expect(
      await screen.findByText(/Chủ phòng ghim câu nào thì câu đó/),
    ).toBeInTheDocument()
  })
})

describe('microphone and sound', () => {
  it('stays off while only the host may speak', async () => {
    openAs('ha', { speakingPolicy: 'HOST_ONLY' })

    expect(
      await screen.findByRole('button', { name: 'Chỉ chủ phòng được nói' }),
    ).toBeDisabled()
    expect(liveKit().audio).toBe(false)
    expect(mocks.local.setMicrophoneEnabled).toHaveBeenCalledWith(false)
  })

  it('cannot be turned on after the host took it away', async () => {
    mocks.canPublish = false
    mocks.isMicrophoneEnabled = false
    openAs('ha')

    expect(
      await screen.findByRole('button', {
        name: 'Chủ phòng đã tắt micro của bạn',
      }),
    ).toBeDisabled()
  })

  it('turns the room off and tells the others', async () => {
    openAs('ha')
    await press('Tắt âm thanh phòng')

    expect(screen.getByTestId('room-sound')).toHaveAttribute(
      'data-muted',
      'true',
    )
    expect(mocks.local.setMetadata).toHaveBeenCalledWith(
      '{"avatar":"an.png","isDeafened":true}',
    )
  })
})

describe('way out of a room', () => {
  it('asks a member, then leaves', async () => {
    openAs('ha')
    await press('Rời phòng')
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Rời phòng',
      }),
    )

    await waitFor(() =>
      expect(mocks.navigate).toHaveBeenCalledWith('/voice-rooms'),
    )
    expect(calls).toHaveBeenCalledWith('leave', {})
  })

  it('makes the host choose the next one before leaving', async () => {
    openAs('an')
    await screen.findByText('Hà')
    await userEvent.click(screen.getByRole('link', { name: 'Danh sách phòng' }))
    await press('Nhường quyền rồi rời phòng')

    await waitFor(() =>
      expect(mocks.navigate).toHaveBeenCalledWith('/voice-rooms'),
    )
    expect(calls.mock.calls.map(([action]) => action)).toEqual([
      'join',
      'transfer-host',
      'leave',
    ])
  })

  it('lets the host end the room for everyone', async () => {
    openAs('an')
    await press('Rời phòng')
    await press('Kết thúc phòng')

    await waitFor(() => expect(calls).toHaveBeenCalledWith('close'))
  })

  it('[AC18] shows a removed person why they are out', async () => {
    openAs('ha')
    await screen.findByText('An')
    act(() => fake.receive('voice-room:member-kicked', { targetUserId: 'ha' }))

    expect(
      await screen.findByRole('heading', {
        name: 'Bạn đã được mời ra khỏi phòng',
      }),
    ).toBeInTheDocument()
    expect(fake.sent).toContainEqual(['voice-room:room:leave', 'room-1'])
  })

  it('ignores the end of another room', async () => {
    openAs('ha')
    await screen.findByText('An')
    act(() => fake.receive('voice-room:closed', { id: 'room-2' }))
    expect(screen.getByText('An')).toBeInTheDocument()

    act(() => fake.receive('voice-room:closed', { id: 'room-1' }))
    expect(
      await screen.findByRole('heading', { name: 'Phòng này đã kết thúc' }),
    ).toBeInTheDocument()
  })

  it('offers the way back after the connection was taken by another tab', async () => {
    openAs('ha')
    await screen.findByText('An')
    act(() => liveKit().onDisconnected(DisconnectReason.DUPLICATE_IDENTITY))

    await press('Chuyển về đây')
    expect(
      await screen.findByRole('heading', { name: 'Luyện Part 2 tối thứ Năm' }),
    ).toBeInTheDocument()
    expect(
      calls.mock.calls.filter(([action]) => action === 'join'),
    ).toHaveLength(2)
  })
})
