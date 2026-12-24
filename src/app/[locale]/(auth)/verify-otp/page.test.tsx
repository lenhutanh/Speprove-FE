import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import VerifyOtpPage from './page'

const navigate = vi.fn()
const setUser = vi.fn()

vi.mock('@/hooks', () => ({
  useNavigate: () => navigate,
  useAuth: () => ({ setUser }),
}))
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useSearchParams: () =>
    new URLSearchParams({ email: 'an@example.com', target: 'verify-register' }),
}))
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
  document.elementFromPoint = vi.fn(() => null)
})

async function submitOtp() {
  renderScreen(<VerifyOtpPage />)
  const user = userEvent.setup()
  await user.type(screen.getByRole('textbox'), '123456')
  await user.click(screen.getByRole('button', { name: 'Xác minh' }))
}

describe('VerifyOtpPage after sign-up', () => {
  beforeEach(() => vi.clearAllMocks())

  it('loads the profile of the new session and opens the learning path, not the login page', async () => {
    const profile = { id: 'u1', email: 'an@example.com' }
    server.use(
      http.post('*/v1/auth/verify-register', () =>
        HttpResponse.json({ success: true, message: 'Đã tạo tài khoản' }),
      ),
      http.get('*/v1/account/me', () =>
        HttpResponse.json({ success: true, data: profile }),
      ),
    )

    await submitOtp()

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('/learning-path', {
        replace: true,
      }),
    )
    expect(setUser).toHaveBeenCalledWith(profile)
    expect(navigate).not.toHaveBeenCalledWith('/login')
  })

  it('stays on the page when the OTP is wrong', async () => {
    const me = vi.fn()
    server.use(
      http.post('*/v1/auth/verify-register', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'OTP is invalid or has expired',
            errorCode: 'ACC_004',
          },
          { status: 400 },
        ),
      ),
      http.get('*/v1/account/me', () => {
        me()
        return HttpResponse.json({ success: false }, { status: 401 })
      }),
    )

    await submitOtp()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Mã chưa đúng hoặc đã hết hạn',
    )
    expect(navigate).not.toHaveBeenCalled()
    expect(me).not.toHaveBeenCalled()
  })
})
