import fileApiRequest from '@/api-requests/file.api-request'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProfileTab from './profile-tab'

const AVATAR_ID = '6b1c299b799bd265b64f1e50'
const AVATAR_URL = `https://cdn.test/${AVATAR_ID}.png`

const baseUser = {
  id: 'u1',
  email: 'learner@example.com',
  fullName: 'Learner',
  avatarUrl: '',
  createdAt: '2026-12-01T08:00:00.000Z',
  phone: null as string | null,
  targetBand: null as number | null,
  examDate: null as string | null,
}

let currentUser = { ...baseUser }
const setUser = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: currentUser, setUser }),
  useMobile: () => false,
}))
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values?.days !== undefined ? `Còn ${values.days} ngày` : key,
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

function renderTab(props?: { showStudyGoal?: boolean }) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <ProfileTab {...props} />
    </QueryClientProvider>,
  )
}

function mockProfileServer() {
  const savedBodies: unknown[] = []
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
      const body = (await request.json()) as Record<string, unknown>
      savedBodies.push(body)
      return HttpResponse.json({
        success: true,
        message: 'Profile updated',
        data: { ...currentUser, ...body, avatarUrl: AVATAR_URL },
      })
    }),
  )
  return savedBodies
}

describe('ProfileTab', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    currentUser = { ...baseUser }
    vi.spyOn(fileApiRequest, 'uploadToPresignedUrl').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows the email as text, the join date, and disables save without changes', () => {
    renderTab()

    expect(screen.getByText('learner@example.com')).toBeInTheDocument()
    expect(screen.getByText('joined_at')).toBeInTheDocument()
    expect(screen.queryByDisplayValue('learner@example.com')).toBeNull()
    expect(screen.getByRole('button', { name: 'save' })).toBeDisabled()
  })

  it('[AC8] saves only the uploaded avatar when other fields are unchanged', async () => {
    const actor = userEvent.setup()
    const savedBodies = mockProfileServer()
    renderTab()

    await actor.upload(
      document.querySelector<HTMLInputElement>('input[type=file]')!,
      new File(['png'], 'me.png', { type: 'image/png' }),
    )
    await actor.click(
      screen.getByRole('button', { name: 'Tùy chọn ảnh đại diện' }),
    )
    await screen.findByRole('menuitem', { name: 'Xem ảnh đại diện' })
    await actor.keyboard('{Escape}')
    await actor.click(screen.getByRole('button', { name: 'save' }))

    await waitFor(() => expect(savedBodies).toEqual([{ avatarId: AVATAR_ID }]))
    expect(toast.success).toHaveBeenCalledWith('Profile updated')
    expect(setUser).toHaveBeenCalledWith(
      expect.objectContaining({ avatarUrl: AVATAR_URL }),
    )
  })

  it('[AC8] saves a new name without touching the avatar or optional fields', async () => {
    const actor = userEvent.setup()
    const savedBodies = mockProfileServer()
    renderTab()

    const name = screen.getByRole('textbox', { name: /full_name/ })
    await actor.clear(name)
    await actor.type(name, 'New Name')
    await actor.click(screen.getByRole('button', { name: 'save' }))

    await waitFor(() => expect(savedBodies).toEqual([{ fullName: 'New Name' }]))
    expect(fileApiRequest.uploadToPresignedUrl).not.toHaveBeenCalled()
  })

  it('[AC7][AC8][AC9] validates phone before sending and saves trimmed phone only', async () => {
    const actor = userEvent.setup()
    const savedBodies = mockProfileServer()
    renderTab()

    const phone = screen.getByLabelText('profile.phone')
    await actor.type(phone, '123')
    await actor.click(screen.getByRole('button', { name: 'save' }))

    expect(
      await screen.findByText(
        'Số điện thoại cần 8–15 chữ số, có thể bắt đầu bằng +',
      ),
    ).toBeInTheDocument()
    expect(savedBodies).toEqual([])

    await actor.clear(phone)
    await actor.type(phone, '+84 912 345 678')
    await actor.click(screen.getByRole('button', { name: 'save' }))

    await waitFor(() =>
      expect(savedBodies).toEqual([{ phone: '+84912345678' }]),
    )
  })

  it('[AC7][AC10] fills saved values, shows days left for a future exam date and hides countdown when passed', () => {
    const future = new Date()
    future.setDate(future.getDate() + 10)
    const futureIso = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(2, '0')}-${String(future.getDate()).padStart(2, '0')}`
    currentUser = {
      ...baseUser,
      phone: '+84912345678',
      targetBand: 7.5,
      examDate: futureIso,
    }
    const { unmount } = renderTab()

    expect(screen.getByDisplayValue('+84912345678')).toBeInTheDocument()
    expect(screen.getByText('Còn 10 ngày')).toBeInTheDocument()
    unmount()

    currentUser = { ...baseUser, examDate: '2020-01-01' }
    renderTab()
    expect(screen.queryByText(/Còn \d+ ngày/)).toBeNull()
  })

  it('hides study goal fields when showStudyGoal is false', () => {
    renderTab({ showStudyGoal: false })

    expect(screen.getByLabelText('profile.phone')).toBeInTheDocument()
    expect(screen.queryByLabelText('profile.target_band')).toBeNull()
    expect(screen.queryByText('profile.exam_date')).toBeNull()
  })
})
