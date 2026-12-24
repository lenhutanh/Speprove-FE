import { ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { adminConnor, mockAdminVoices } from '@/testing/fixtures/voice'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { VoiceListView } from './voice-list-view'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock(
  '@/i18n/navigation',
  async () => (await import('@/testing/admin-page')).mockAdminNavigation,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(stubPointerApis)

const ALL = Object.values(PERMISSION.VOICE)

const useCatalog = (data = mockAdminVoices) =>
  server.use(
    http.get('*/v1/voice/all', () =>
      HttpResponse.json({ success: true, data }),
    ),
  )

const renderView = () => renderScreen(<VoiceListView />)

const rowOf = (name: string) =>
  screen.getByRole('row', { name: new RegExp(name) })

async function openMenu(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) {
  await screen.findByText(name)
  await user.click(screen.getByRole('button', { name: `Tùy chọn của ${name}` }))
}

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

describe('VoiceListView', () => {
  beforeEach(() => openAdminPage(ALL))

  it('shows every voice with its status, speed, pitch and default mark', async () => {
    useCatalog()
    renderView()

    expect(await screen.findByText('Aria')).toBeInTheDocument()
    const aria = rowOf('Aria')
    expect(within(aria).getByText('Mặc định')).toBeInTheDocument()
    expect(within(aria).getByText('Hoạt động')).toBeInTheDocument()
    expect(within(aria).getByText('Nữ')).toBeInTheDocument()
    expect(within(aria).getByText('Anh-Mỹ')).toBeInTheDocument()

    const connor = rowOf('Connor')
    expect(within(connor).getByText('Tạm dừng')).toBeInTheDocument()
    expect(within(connor).getByText('1.1')).toBeInTheDocument()
    expect(within(connor).getByText('2')).toBeInTheDocument()
    expect(within(connor).queryByText('Mặc định')).not.toBeInTheDocument()
  })

  it('shows the empty state for an empty catalog', async () => {
    useCatalog([])
    renderView()

    expect(await screen.findByText('Chưa có giọng nào')).toBeInTheDocument()
  })

  it('offers a retry when the list cannot be loaded', async () => {
    useCatalog()
    server.use(
      http.get(
        '*/v1/voice/all',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderView()

    await userEvent.click(
      await screen.findByRole('button', { name: messages.voice.retry }),
    )

    expect(await screen.findByText('Aria')).toBeInTheDocument()
  })

  it('shows skeleton rows while loading', async () => {
    let requested = false
    server.use(
      http.get('*/v1/voice/all', () => {
        requested = true
        return new Promise(() => {})
      }),
    )
    const { container } = renderView()

    expect(
      container.querySelectorAll('[data-slot="skeleton"]').length,
    ).toBeGreaterThan(0)
    await waitFor(() => expect(requested).toBe(true))
  })

  describe('search and filters', () => {
    const useRecordedRequests = () => {
      const seen: string[] = []
      server.use(
        http.get('*/v1/voice/all', ({ request }) => {
          seen.push(new URL(request.url).search)
          return HttpResponse.json({ success: true, data: mockAdminVoices })
        }),
      )
      return seen
    }

    it('asks the backend with the search, the accent and the gender of the URL', async () => {
      openAdminPage(ALL, { search: ' ar ', locale: 'en-US', gender: 'FEMALE' })
      const seen = useRecordedRequests()
      renderView()

      await screen.findByText('Aria')

      expect(seen).toEqual(['?search=ar&locale=en-US&gender=FEMALE'])
    })

    it('ignores an accent or a gender it does not know', async () => {
      openAdminPage(ALL, { locale: 'xx-YY', gender: 'NEUTRAL' })
      const seen = useRecordedRequests()
      renderView()

      await screen.findByText('Aria')

      expect(seen).toEqual([''])
    })

    it('shows the search box and the current filters', async () => {
      openAdminPage(ALL, { search: 'ar', locale: 'en-GB', gender: 'MALE' })
      useCatalog()
      renderView()

      await screen.findByText('Aria')

      expect(screen.getByPlaceholderText('Tìm theo tên')).toHaveValue('ar')
      expect(
        screen.getByRole('combobox', { name: 'Giọng vùng' }),
      ).toHaveTextContent('Anh-Anh')
      expect(
        screen.getByRole('combobox', { name: 'Giới tính' }),
      ).toHaveTextContent('Nam')
    })

    it('writes the chosen accent and gender to the URL, and "all" removes them', async () => {
      openAdminPage(ALL, { locale: 'en-GB', gender: 'MALE' })
      useCatalog()
      const user = userEvent.setup()
      renderView()
      await screen.findByText('Aria')

      await user.click(screen.getByRole('combobox', { name: 'Giọng vùng' }))
      await user.click(await screen.findByRole('option', { name: 'Anh-Mỹ' }))
      expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
        { locale: 'en-US' },
        { replace: true },
      )

      await user.click(screen.getByRole('combobox', { name: 'Giọng vùng' }))
      await user.click(
        await screen.findByRole('option', { name: 'Mọi giọng vùng' }),
      )
      expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
        { locale: null },
        { replace: true },
      )

      await user.click(screen.getByRole('combobox', { name: 'Giới tính' }))
      await user.click(await screen.findByRole('option', { name: 'Nữ' }))
      expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
        { gender: 'FEMALE' },
        { replace: true },
      )

      await user.click(screen.getByRole('combobox', { name: 'Giới tính' }))
      await user.click(await screen.findByRole('option', { name: 'Nam và nữ' }))
      expect(adminPage.setQueryParams).toHaveBeenLastCalledWith(
        { gender: null },
        { replace: true },
      )
    })

    it('writes the typed search to the URL', async () => {
      useCatalog()
      const user = userEvent.setup()
      renderView()
      await screen.findByText('Aria')

      await user.type(screen.getByPlaceholderText('Tìm theo tên'), 'ar')

      await waitFor(() =>
        expect(adminPage.setQueryParams).toHaveBeenCalledWith(
          { search: 'ar' },
          { replace: true },
        ),
      )
    })

    it('says that no voice matches when a filter is set and nothing is found', async () => {
      openAdminPage(ALL, { gender: 'MALE' })
      useCatalog([])
      renderView()

      expect(
        await screen.findByText('Không có giọng phù hợp'),
      ).toBeInTheDocument()
      expect(screen.queryByText('Chưa có giọng nào')).not.toBeInTheDocument()
    })
  })

  describe('permissions', () => {
    it('hides the add button without VOICE:CREATE', async () => {
      openAdminPage([PERMISSION.VOICE.LIST, PERMISSION.VOICE.UPDATE])
      useCatalog()
      renderView()

      await screen.findByText('Aria')

      expect(
        screen.queryByRole('button', { name: /Thêm giọng/ }),
      ).not.toBeInTheDocument()
    })

    it('hides the row menu without VOICE:UPDATE but keeps the sample', async () => {
      openAdminPage([PERMISSION.VOICE.LIST])
      useCatalog()
      renderView()

      await screen.findByText('Aria')

      expect(
        screen.queryByRole('button', { name: /Tùy chọn của/ }),
      ).not.toBeInTheDocument()
      expect(
        screen.getAllByRole('button', { name: /Nghe thử giọng/ }),
      ).toHaveLength(3)
    })
  })

  describe('row menu', () => {
    it('offers only edit for the default voice', async () => {
      useCatalog()
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Aria')

      expect(menuLabels()).toEqual(['Sửa'])
    })

    it('offers edit, turn off and make default for an active voice', async () => {
      useCatalog()
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Libby')

      expect(menuLabels()).toEqual(['Sửa', 'Đặt làm mặc định', 'Tạm dừng'])
    })

    it('offers only edit and turn on for an off voice', async () => {
      useCatalog()
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Connor')

      expect(menuLabels()).toEqual(['Sửa', 'Kích hoạt'])
    })
  })

  describe('a draft voice', () => {
    const draft = { ...mockAdminVoices[1], status: 'DRAFT' } as const

    it('offers edit, turn on and delete, and never turn off', async () => {
      useCatalog([draft])
      const user = userEvent.setup()
      renderView()

      expect(await screen.findByText('Bản nháp')).toBeInTheDocument()
      await openMenu(user, 'Connor')

      expect(menuLabels()).toEqual(['Sửa', 'Kích hoạt', 'Xóa bản nháp'])
    })

    it('deletes after the admin confirms, and sends nothing before', async () => {
      useCatalog([draft])
      const calls = vi.fn()
      server.use(
        http.delete('*/v1/voice/:id', ({ params }) => {
          calls(params.id)
          return HttpResponse.json({ success: true, data: null })
        }),
      )
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Connor')
      await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
      const dialog = await screen.findByRole('alertdialog')
      expect(calls).not.toHaveBeenCalled()
      await user.click(
        within(dialog).getByRole('button', { name: 'Xóa giọng' }),
      )

      await waitFor(() => expect(calls).toHaveBeenCalledWith(draft.id))
    })
  })

  describe('confirmed actions', () => {
    const confirmRequests = () => {
      const requests: { url: string; body: unknown }[] = []
      server.use(
        http.put('*/v1/voice/:id/status', async ({ request }) => {
          requests.push({ url: 'status', body: await request.json() })
          return HttpResponse.json({ success: true, message: 'OK', data: {} })
        }),
        http.put('*/v1/voice/:id/default', () => {
          requests.push({ url: 'default', body: null })
          return HttpResponse.json({ success: true, message: 'OK', data: {} })
        }),
      )
      return requests
    }

    it('asks before turning a voice off, then sends it', async () => {
      useCatalog()
      const requests = confirmRequests()
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Libby')
      await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))

      const dialog = await screen.findByRole('alertdialog')
      expect(
        within(dialog).getByText('Tạm dừng giọng Libby?'),
      ).toBeInTheDocument()
      expect(requests).toEqual([])

      await user.click(within(dialog).getByRole('button', { name: 'Tạm dừng' }))

      await waitFor(() =>
        expect(requests).toEqual([
          { url: 'status', body: { status: 'INACTIVE' } },
        ]),
      )
      expect(toast.success).toHaveBeenCalledWith('Đã tạm dừng giọng Libby')
    })

    it('asks before turning a voice on, then sends it', async () => {
      useCatalog()
      const requests = confirmRequests()
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Connor')
      await user.click(screen.getByRole('menuitem', { name: 'Kích hoạt' }))
      const dialog = await screen.findByRole('alertdialog')
      await user.click(
        within(dialog).getByRole('button', { name: 'Kích hoạt' }),
      )

      await waitFor(() =>
        expect(requests).toEqual([
          { url: 'status', body: { status: 'ACTIVE' } },
        ]),
      )
    })

    it('asks before making a voice the default, then sends it', async () => {
      useCatalog()
      const requests = confirmRequests()
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Libby')
      await user.click(
        screen.getByRole('menuitem', { name: 'Đặt làm mặc định' }),
      )
      const dialog = await screen.findByRole('alertdialog')
      await user.click(
        within(dialog).getByRole('button', { name: 'Đặt mặc định' }),
      )

      await waitFor(() =>
        expect(requests).toEqual([{ url: 'default', body: null }]),
      )
    })

    it('sends nothing when the admin cancels', async () => {
      useCatalog()
      const requests = confirmRequests()
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Libby')
      await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
      const dialog = await screen.findByRole('alertdialog')
      await user.click(within(dialog).getByRole('button', { name: 'Để sau' }))

      await waitFor(() =>
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
      )
      expect(requests).toEqual([])
    })

    it('says why a voice cannot be paused, and reloads the list', async () => {
      let listRequests = 0
      server.use(
        http.get('*/v1/voice/all', () => {
          listRequests += 1
          return HttpResponse.json({ success: true, data: mockAdminVoices })
        }),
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
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Libby')
      await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
      const dialog = await screen.findByRole('alertdialog')
      await user.click(within(dialog).getByRole('button', { name: 'Tạm dừng' }))

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith(
          expect.stringContaining('Đặt giọng khác làm mặc định trước đã'),
        ),
      )
      await waitFor(() => expect(listRequests).toBe(2))
    })
  })

  describe('sample and dialogs', () => {
    it('plays the sample of a voice that is off', async () => {
      useCatalog()
      let requested = ''
      server.use(
        http.get('*/v1/voice/:id/sample-audio', ({ params }) => {
          requested = String(params.id)
          return HttpResponse.json({ success: false }, { status: 503 })
        }),
      )
      const user = userEvent.setup()
      renderView()

      await screen.findByText('Connor')
      await user.click(
        within(rowOf('Connor')).getByRole('button', { name: /Nghe thử giọng/ }),
      )

      await waitFor(() => expect(requested).toBe(adminConnor.id))
    })

    it('opens the add dialog', async () => {
      useCatalog()
      server.use(
        http.get('*/v1/voice/engine-voices', () =>
          HttpResponse.json({ success: true, data: [] }),
        ),
      )
      const user = userEvent.setup()
      renderView()

      await user.click(
        await screen.findByRole('button', { name: /Thêm giọng/ }),
      )

      expect(
        await screen.findByRole('heading', { name: 'Thêm giọng đọc' }),
      ).toBeInTheDocument()
    })

    it('opens the edit dialog with the voice filled in', async () => {
      useCatalog()
      const user = userEvent.setup()
      renderView()

      await openMenu(user, 'Connor')
      await user.click(screen.getByRole('menuitem', { name: 'Sửa' }))

      expect(
        await screen.findByRole('heading', { name: 'Sửa giọng đọc' }),
      ).toBeInTheDocument()
      expect(screen.getByLabelText(/Tên hiện cho người học/)).toHaveValue(
        'Connor',
      )
    })
  })
})
