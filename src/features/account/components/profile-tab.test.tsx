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
const currentUser = {
  id: 'u1',
  email: 'learner@example.com',
  fullName: 'Learner',
  avatarUrl: '',
  createdAt: '2026-12-01T08:00:00.000Z',
}
const setUser = vi.fn()

vi.mock('@/hooks', () => ({
  useAuth: () => ({ user: currentUser, setUser }),
  useMobile: () => false,
}))
vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

function renderTab() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <ProfileTab />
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
  it('shows the email as text and the join date, not as an input', () => {
    renderTab()

    expect(screen.getByText('learner@example.com')).toBeInTheDocument()
    expect(screen.getByText('joined_at')).toBeInTheDocument()
    expect(screen.queryByDisplayValue('learner@example.com')).toBeNull()
  })

  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(fileApiRequest, 'uploadToPresignedUrl').mockResolvedValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('saves the uploaded avatar with the profile and shows the saved user', async () => {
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

    await waitFor(() =>
      expect(savedBodies).toEqual([
        { fullName: 'Learner', avatarId: AVATAR_ID },
      ]),
    )
    expect(toast.success).toHaveBeenCalledWith('Profile updated')
    expect(setUser).toHaveBeenCalledWith(
      expect.objectContaining({ avatarUrl: AVATAR_URL }),
    )
  })

  it('saves a new name without touching the avatar', async () => {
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
})
