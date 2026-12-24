import fileApiRequest from '@/api-requests/file.api-request'
import { ErrorCodes } from '@/constants'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import type { UserResType } from '@/types'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProfileTab from './profile-tab'

const AVATAR_ID = '6b1c299b799bd265b64f1e50'
const AVATAR_URL = `https://cdn.test/${AVATAR_ID}.png`

const baseUser: Partial<UserResType> = {
  id: 'u1',
  email: 'learner@example.com',
  fullName: 'Learner',
  avatarUrl: '',
  createdAt: '2026-12-21T08:00:00.000Z',
  phone: null,
  bio: null,
  occupation: null,
  interests: [],
  hasPassword: true,
}

let user = { ...baseUser }
const setUser = vi.fn()
const signInWithGoogle = vi.hoisted(() => vi.fn())

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user, setUser }),
  useMobile: () => false,
}))
vi.mock('@/i18n/navigation', () => ({ usePathname: () => '/account' }))
vi.mock('@/utils/google-sign-in.util', () => ({ signInWithGoogle }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const press = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))

const type = async (label: string, text: string) => {
  const field = screen.getByLabelText(label)
  await userEvent.clear(field)
  await userEvent.type(field, text)
}

function saveProfiles() {
  const bodies: unknown[] = []
  server.use(
    http.post('*/v1/file/uploads', () =>
      HttpResponse.json({
        success: true,
        data: {
          fileId: AVATAR_ID,
          upload: { method: 'PUT', url: 'https://storage.test/q', headers: {} },
        },
      }),
    ),
    http.post('*/v1/file/:id/complete', ({ params }) =>
      HttpResponse.json({
        success: true,
        data: { fileId: params.id, status: 'READY', url: AVATAR_URL },
      }),
    ),
    http.put('*/v1/account/update-profile', async ({ request }) => {
      bodies.push(await request.json())
      return HttpResponse.json({
        success: true,
        message: 'Đã lưu',
        data: { ...user, avatarUrl: AVATAR_URL },
      })
    }),
  )
  return bodies
}

beforeEach(() => {
  vi.clearAllMocks()
  window.sessionStorage.clear()
  user = { ...baseUser }
  vi.spyOn(fileApiRequest, 'uploadToPresignedUrl').mockResolvedValue()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  document.elementFromPoint = vi.fn(() => null)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('profile, read', () => {
  it('[AC23] shows the introduction first and the private facts apart', () => {
    user = {
      ...user,
      bio: 'Mình hay run.',
      occupation: 'STUDENT',
      interests: ['TRAVEL', 'MOVIES'],
    }
    renderScreen(<ProfileTab />)

    expect(
      screen.getByText('Sinh viên, tham gia từ 21/12/2026'),
    ).toBeInTheDocument()
    expect(screen.getByText('Mình hay run.')).toBeInTheDocument()
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual(['Du lịch', 'Phim ảnh'])
    expect(
      screen.getByText('Bạn học khác không thấy phần này.'),
    ).toBeInTheDocument()
    expect(screen.getByText('learner@example.com')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('invites a person who has not introduced themselves', () => {
    renderScreen(<ProfileTab />)

    expect(screen.getByText('Tham gia từ 21/12/2026')).toBeInTheDocument()
    expect(screen.getByText(/Bạn chưa giới thiệu gì/)).toBeInTheDocument()
    expect(screen.getByText('Chưa có')).toBeInTheDocument()
  })
})

describe('profile, edit', () => {
  it('[AC23] saves the introduction, with at most three interests', async () => {
    const bodies = saveProfiles()
    renderScreen(<ProfileTab />)
    await press('Chỉnh sửa')

    await press('Học sinh')
    await press('Sinh viên')
    for (const interest of ['Du lịch', 'Âm nhạc', 'Nấu ăn', 'Trò chơi']) {
      await press(interest)
    }
    await type('Vài lời giới thiệu', 'Mình hay run.')
    await press('Lưu thay đổi')

    await waitFor(() =>
      expect(bodies).toEqual([
        {
          bio: 'Mình hay run.',
          occupation: 'STUDENT',
          interests: ['TRAVEL', 'MUSIC', 'COOKING'],
        },
      ]),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã lưu hồ sơ')
    expect(
      await screen.findByRole('button', { name: 'Chỉnh sửa' }),
    ).toBeInTheDocument()
  })

  it('[AC8] saves only the uploaded avatar when other fields are unchanged', async () => {
    const bodies = saveProfiles()
    renderScreen(<ProfileTab />)
    await press('Chỉnh sửa')

    await userEvent.upload(
      document.querySelector<HTMLInputElement>('input[type=file]')!,
      new File(['png'], 'me.png', { type: 'image/png' }),
    )
    await press('Tùy chọn ảnh đại diện')
    await screen.findByRole('menuitem', { name: 'Xem ảnh đại diện' })
    await userEvent.keyboard('{Escape}')
    await press('Lưu thay đổi')

    await waitFor(() => expect(bodies).toEqual([{ avatarId: AVATAR_ID }]))
    expect(setUser).toHaveBeenCalledWith(
      expect.objectContaining({ avatarUrl: AVATAR_URL }),
    )
  })

  it('[AC7] [AC9] checks the phone before sending, and sends it without spaces', async () => {
    const bodies = saveProfiles()
    renderScreen(<ProfileTab />)
    await press('Chỉnh sửa')

    await type('Số điện thoại', '123')
    await press('Lưu thay đổi')
    expect(
      await screen.findByText(
        'Số điện thoại cần 8–15 chữ số, có thể bắt đầu bằng +',
      ),
    ).toBeInTheDocument()
    expect(bodies).toEqual([])

    await type('Số điện thoại', '+84 912 345 678')
    await press('Lưu thay đổi')
    await waitFor(() => expect(bodies).toEqual([{ phone: '+84912345678' }]))
  })

  it('goes back without a request when nothing changed', async () => {
    const bodies = saveProfiles()
    renderScreen(<ProfileTab />)
    await press('Chỉnh sửa')
    await press('Lưu thay đổi')

    expect(
      await screen.findByRole('button', { name: 'Chỉnh sửa' }),
    ).toBeInTheDocument()
    expect(bodies).toEqual([])
  })
})

describe('change of email', () => {
  const requests: unknown[] = []
  const answer = (status: number, body: object) =>
    server.use(
      http.post('*/v1/auth/change-email', async ({ request }) => {
        requests.push(await request.json())
        return HttpResponse.json(body, { status })
      }),
    )
  const open = async () => {
    renderScreen(<ProfileTab />)
    await press('Chỉnh sửa')
    await press('Đổi email')
  }

  beforeEach(() => {
    requests.length = 0
  })

  it('[AC24] asks for the password, then for the code of the new address', async () => {
    answer(200, {
      success: true,
      message: 'Đã gửi mã',
      data: { cooldownSeconds: 60 },
    })
    const codes: unknown[] = []
    server.use(
      http.post('*/v1/auth/verify-change-email', async ({ request }) => {
        codes.push(await request.json())
        return HttpResponse.json({ success: true, data: null })
      }),
    )
    await open()

    await type('Email mới', 'new@example.com')
    await type('Mật khẩu hiện tại', 'Password1!')
    await press('Gửi mã')

    expect(
      await screen.findByRole('heading', { name: 'Nhập mã xác minh' }),
    ).toBeInTheDocument()
    expect(requests).toEqual([
      { email: 'new@example.com', currentPassword: 'Password1!' },
    ])
    expect(screen.getByText(/Gửi lại sau \d+ giây/)).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Mã 6 chữ số'), '123456')
    await press('Đổi email')

    await waitFor(() =>
      expect(setUser).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'new@example.com' }),
      ),
    )
    expect(codes).toEqual([{ otp: '123456' }])
  })

  it('stays on the address when the password is wrong', async () => {
    answer(400, {
      success: false,
      message: 'Current password is wrong',
      errorCode: ErrorCodes.BAD_REQUEST,
    })
    await open()

    await type('Email mới', 'new@example.com')
    await type('Mật khẩu hiện tại', 'Password1!')
    await press('Gửi mã')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Mật khẩu hiện tại chưa đúng.',
    )
    expect(screen.getByLabelText('Email mới')).toHaveValue('new@example.com')
  })

  it('[AC24] sends a Google-only account to a new sign-in when the last one is old', async () => {
    user = { ...user, hasPassword: false }
    answer(403, { success: false, errorCode: 'AUTH_014' })
    await open()
    expect(screen.queryByLabelText('Mật khẩu hiện tại')).toBeNull()

    await type('Email mới', 'new@example.com')
    await press('Gửi mã')
    await press('Đăng nhập lại bằng Google')

    expect(requests).toEqual([{ email: 'new@example.com' }])
    expect(signInWithGoogle).toHaveBeenCalledWith('/account')
  })
})
