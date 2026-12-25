import { ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import { mockThemeOverview, mockThemes } from '@/testing/fixtures/question-bank'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeListView } from './theme-list-view'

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

const ALL = Object.values(PERMISSION.THEME)
const [travel, energy, law] = mockThemes

const sent = vi.fn()
const record = async ({ request }: { request: Request }) => {
  sent(request.method, new URL(request.url).pathname, await request.json())
  return HttpResponse.json({ success: true, data: {} })
}

const useThemes = (overview: object = {}) =>
  server.use(
    http.get('*/v1/theme', () =>
      HttpResponse.json({
        success: true,
        data: { ...mockThemeOverview, ...overview },
      }),
    ),
    http.post('*/v1/theme', record),
    http.put('*/v1/theme/order', record),
    http.put('*/v1/theme/:id', record),
    http.put('*/v1/theme/:id/status', record),
  )

const row = async (name: string) =>
  within((await screen.findByText(name)).closest('tr')!)

const openMenu = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) =>
  user.click(
    await screen.findByRole('button', { name: `Tùy chọn của ${name}` }),
  )

const choose = async (name: string, action: string) => {
  const user = userEvent.setup()
  await openMenu(user, name)
  await user.click(screen.getByRole('menuitem', { name: action }))
  return user
}

describe('[learning-path-v2 AC2, AC3] ThemeListView', () => {
  beforeEach(() => {
    openAdminPage(ALL)
    useThemes()
  })

  it('shows the themes in order with their code, questions by difficulty and status', async () => {
    renderScreen(<ThemeListView />)

    const first = await row(travel.name)
    expect(first.getByText('travel')).toBeInTheDocument()
    expect(first.getByText('11')).toBeInTheDocument()
    expect(first.getByText('6 dễ, 5 trung bình')).toBeInTheDocument()
    expect(first.getByText('Đủ câu')).toBeInTheDocument()
    expect((await row(energy.name)).getByText('Thiếu câu')).toBeInTheDocument()
    const hidden = await row(law.name)
    expect(hidden.getByText('Đang ẩn')).toBeInTheDocument()
    expect(hidden.queryByText('Thiếu câu')).not.toBeInTheDocument()
    expect(
      screen.getAllByRole('rowheader').map((cell) => cell.textContent),
    ).toEqual([
      expect.stringContaining(travel.name),
      expect.stringContaining(energy.name),
      expect.stringContaining(law.name),
    ])
  })

  it('links to the topics and cue cards without a theme', async () => {
    renderScreen(<ThemeListView />)

    expect(
      await screen.findByRole('link', { name: '3 chủ đề' }),
    ).toHaveAttribute('href', '/admin/topics?themeId=none')
    expect(screen.getByRole('link', { name: '2 cue card' })).toHaveAttribute(
      'href',
      '/admin/questions?part=2&themeId=none',
    )
  })

  it('says nothing about content without a theme when there is none', async () => {
    useThemes({ withoutTheme: { topics: 0, cueCards: 0 } })
    renderScreen(<ThemeListView />)

    await screen.findByText(travel.name)
    expect(screen.queryByText(/chưa có chủ đề lớn/)).not.toBeInTheDocument()
  })

  it('explains why nothing is counted without a published forecast', async () => {
    useThemes({ forecastId: null, withoutTheme: { topics: 0, cueCards: 0 } })
    renderScreen(<ThemeListView />)

    expect(
      await screen.findByText(/Chưa có bộ đề nào được xuất bản/),
    ).toBeInTheDocument()
    expect(screen.queryByText('Thiếu câu')).not.toBeInTheDocument()
  })

  it('moves a theme up and down, and not past the ends', async () => {
    renderScreen(<ThemeListView />)

    const user = await choose(energy.name, 'Chuyển lên')
    await waitFor(() =>
      expect(sent).toHaveBeenLastCalledWith(
        'PUT',
        expect.stringContaining('/v1/theme/order'),
        { ids: [energy.id, travel.id, law.id] },
      ),
    )
    await choose(energy.name, 'Chuyển xuống')
    await waitFor(() =>
      expect(sent.mock.lastCall?.[2]).toEqual({
        ids: [travel.id, law.id, energy.id],
      }),
    )
    await openMenu(user, travel.name)
    expect(
      screen.queryByRole('menuitem', { name: 'Chuyển lên' }),
    ).not.toBeInTheDocument()
  })

  it('says to load again when the order was changed by someone else', async () => {
    server.use(
      http.put('*/v1/theme/order', () =>
        HttpResponse.json(
          { success: false, message: 'x', errorCode: ErrorCodes.CONFLICT },
          { status: 409 },
        ),
      ),
    )
    renderScreen(<ThemeListView />)

    await choose(energy.name, 'Chuyển lên')

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Danh sách vừa thay đổi. Bạn xem lại rồi chuyển lần nữa nhé.',
      ),
    )
  })

  it('hides a theme after a confirmation and shows it again', async () => {
    renderScreen(<ThemeListView />)

    const user = await choose(travel.name, 'Ẩn')
    expect(sent).not.toHaveBeenCalled()
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Ẩn chủ đề lớn',
      }),
    )
    await waitFor(() =>
      expect(sent).toHaveBeenCalledWith(
        'PUT',
        expect.stringContaining(`/theme/${travel.id}/status`),
        { status: 'INACTIVE' },
      ),
    )

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    )
    await choose(law.name, 'Hiện lại')
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Hiện lại',
      }),
    )
    await waitFor(() =>
      expect(sent.mock.lastCall?.[2]).toEqual({ status: 'ACTIVE' }),
    )
  })

  it('adds a theme and renames one', async () => {
    renderScreen(<ThemeListView />)
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Thêm chủ đề lớn' }),
    )
    const dialog = within(await screen.findByRole('dialog'))
    await user.type(dialog.getByLabelText('Tên chủ đề lớn'), ' Động vật ')
    await user.click(dialog.getByRole('button', { name: 'Thêm chủ đề lớn' }))
    await waitFor(() =>
      expect(sent).toHaveBeenCalledWith(
        'POST',
        expect.stringContaining('/theme'),
        { name: 'Động vật' },
      ),
    )

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await choose(travel.name, 'Đổi tên')
    const edit = within(await screen.findByRole('dialog'))
    const field = edit.getByLabelText('Tên chủ đề lớn')
    expect(field).toHaveValue(travel.name)
    await user.clear(field)
    await user.type(field, 'Khám phá')
    await user.click(edit.getByRole('button', { name: 'Lưu thay đổi' }))
    await waitFor(() =>
      expect(sent).toHaveBeenLastCalledWith(
        'PUT',
        expect.stringContaining(`/theme/${travel.id}`),
        { name: 'Khám phá' },
      ),
    )
  })

  it('keeps the form open and explains a name that is taken', async () => {
    server.use(
      http.post('*/v1/theme', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'x',
            errorCode: ErrorCodes.DUPLICATE_ENTRY,
          },
          { status: 409 },
        ),
      ),
    )
    renderScreen(<ThemeListView />)
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: 'Thêm chủ đề lớn' }),
    )
    const dialog = within(await screen.findByRole('dialog'))
    await user.type(dialog.getByLabelText('Tên chủ đề lớn'), 'Du lịch')
    await user.click(dialog.getByRole('button', { name: 'Thêm chủ đề lớn' }))

    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'Đã có chủ đề lớn tên này',
    )
  })

  it('shows a reader no add button and no menu', async () => {
    openAdminPage([PERMISSION.THEME.LIST])
    renderScreen(<ThemeListView />)

    await screen.findByText(travel.name)
    expect(
      screen.queryByRole('button', { name: 'Thêm chủ đề lớn' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Tùy chọn của/ }),
    ).not.toBeInTheDocument()
  })
})
