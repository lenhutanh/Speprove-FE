import { openUrl } from '@/testing/mock-url'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import LoginPage from './page'

const { navigate, signInWithGoogle, toastError } = vi.hoisted(() => ({
  navigate: vi.fn(),
  signInWithGoogle: vi.fn(),
  toastError: vi.fn(),
}))

vi.mock('@/hooks', async (original) => ({
  ...(await original<typeof import('@/hooks')>()),
  useNavigate: () => navigate,
}))
vi.mock('@/i18n/navigation', async () => {
  const { mockNavigation } = await import('@/testing/mock-url')
  return mockNavigation
})
vi.mock('next/navigation', async (original) => {
  const { useMockSearchParams } = await import('@/testing/mock-url')
  return {
    ...(await original<typeof import('next/navigation')>()),
    useSearchParams: useMockSearchParams,
  }
})
vi.mock('@/utils/google-sign-in.util', () => ({ signInWithGoogle }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: toastError } }))

const refuse = (status: number, errorCode: string) =>
  server.use(
    http.post('*/v1/auth/login', () =>
      HttpResponse.json(
        { success: false, message: 'English text', errorCode },
        { status },
      ),
    ),
  )

async function signIn() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), 'an@example.com')
  await user.type(screen.getByLabelText('Mật khẩu'), 'matkhau123')
  await user.click(screen.getByRole('button', { name: 'Đăng nhập' }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    openUrl('/login')
  })

  it('says above the form that the email or the password is wrong', async () => {
    refuse(400, 'ACC_003')
    renderScreen(<LoginPage />)
    await signIn()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email hoặc mật khẩu chưa đúng',
    )
    expect(toastError).not.toHaveBeenCalled()
    expect(navigate).not.toHaveBeenCalled()
  })

  it('asks to wait after too many tries', async () => {
    refuse(429, 'SYS_003')
    renderScreen(<LoginPage />)
    await signIn()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Đợi ít phút rồi thử lại',
    )
  })

  it('goes back to the page that asked for the sign-in', async () => {
    server.use(
      http.post('*/v1/auth/login', () => HttpResponse.json({ success: true })),
      http.get('*/v1/account/me', () =>
        HttpResponse.json({
          success: true,
          data: { id: 'u1', email: 'an@example.com', permissions: [] },
        }),
      ),
    )
    openUrl('/login?returnUrl=%2Faccount%3Ftab%3Dcredit')
    renderScreen(<LoginPage />)
    await signIn()

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/account?tab=credit', {
        replace: true,
      }),
    )
  })

  it('explains a Google sign-in that failed and lets the person try again', async () => {
    openUrl('/login?errorCode=AUTH_008&returnUrl=%2Faccount')
    renderScreen(<LoginPage />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Chưa đăng nhập được bằng Google',
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Tiếp tục với Google' }),
    )
    expect(signInWithGoogle).toHaveBeenCalledWith('/account')
  })
})
