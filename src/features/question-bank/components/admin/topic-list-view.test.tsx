import { CONTENT_STATUS, ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { adminPage, openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  mockThemeOverview,
  mockThemes,
  mockTopics,
} from '@/testing/fixtures/question-bank'
import { renderScreen } from '@/testing/render-screen'
import { server } from '@/testing/server'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { TopicListView } from './topic-list-view'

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

const ALL = [
  ...Object.values(PERMISSION.TOPIC),
  PERMISSION.QUESTION.LIST,
  PERMISSION.QUESTION.CREATE,
]
const [hometown, music] = mockTopics
const draft = { ...hometown, status: CONTENT_STATUS.DRAFT }

const requests: URLSearchParams[] = []
const useTopics = (data = mockTopics, meta?: object) =>
  server.use(
    http.get('*/v1/topic', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      return HttpResponse.json({ success: true, data, meta })
    }),
  )

const openMenu = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) =>
  user.click(
    await screen.findByRole('button', { name: `Tùy chọn của ${name}` }),
  )

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

const confirm = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) =>
  user.click(
    within(await screen.findByRole('alertdialog')).getByRole('button', {
      name,
    }),
  )

describe('TopicListView', () => {
  beforeEach(() => {
    requests.length = 0
    openAdminPage(ALL)
  })

  it('shows each topic with its questions, difficulty and status', async () => {
    useTopics([{ ...hometown, questionCount: 5 }, music])
    renderScreen(<TopicListView />)

    const row = (await screen.findByText('Hometown')).closest('tr')!
    expect(within(row).getByRole('link', { name: 'Hometown' })).toHaveAttribute(
      'href',
      `/admin/topics/${hometown.id}`,
    )
    expect(within(row).getByText('5')).toBeInTheDocument()
    expect(within(row).getByText('Dễ')).toBeInTheDocument()
    expect(within(row).getByText('Hoạt động')).toBeInTheDocument()
    expect(screen.getByText('Tạm dừng')).toBeInTheDocument()
  })

  it('asks the backend for the filters and the page in the address', async () => {
    openAdminPage(ALL, {
      search: ' mu ',
      status: 'ACTIVE',
      difficulty: 'EASY',
      page: '3',
    })
    useTopics([])
    renderScreen(<TopicListView />)

    await screen.findByText('Không có chủ đề phù hợp')
    expect(Object.fromEntries(requests.at(-1)!)).toEqual({
      search: 'mu',
      status: 'ACTIVE',
      difficulty: 'EASY',
      page: '3',
      limit: '12',
    })
  })

  describe('[learning-path-v2 AC2] theme', () => {
    const useThemes = () =>
      server.use(
        http.get('*/v1/theme', () =>
          HttpResponse.json({ success: true, data: mockThemeOverview }),
        ),
      )

    it('shows the theme of each topic, or that it has none', async () => {
      useTopics([{ ...hometown, theme: { id: 't', name: 'Du lịch' } }, music])
      renderScreen(<TopicListView />)

      const row = (await screen.findByText('Hometown')).closest('tr')!
      expect(within(row).getByText('Du lịch')).toBeInTheDocument()
      const other = screen.getByText('Music').closest('tr')!
      expect(within(other).getByText('Chưa có')).toBeInTheDocument()
    })

    it.each(['none', mockThemes[0].id])('filters by %s', async (themeId) => {
      openAdminPage([...ALL, PERMISSION.THEME.LIST], { themeId })
      useThemes()
      useTopics([])
      renderScreen(<TopicListView />)

      await screen.findByText('Không có chủ đề phù hợp')
      expect(requests.at(-1)!.get('themeId')).toBe(themeId)
    })

    it('offers every theme and "no theme" as a filter', async () => {
      openAdminPage([...ALL, PERMISSION.THEME.LIST], { themeId: 'nope' })
      useThemes()
      useTopics()
      renderScreen(<TopicListView />)
      const user = userEvent.setup()

      await screen.findByText('Hometown')
      expect(requests.at(-1)!.has('themeId')).toBe(false)
      await user.click(
        await screen.findByRole('combobox', { name: 'Chủ đề lớn' }),
      )
      expect(
        (await screen.findAllByRole('option')).map((item) => item.textContent),
      ).toEqual([
        'Mọi chủ đề lớn',
        'Chưa có chủ đề lớn',
        'Du lịch',
        'Năng lượng',
        'Pháp luật (đang ẩn)',
      ])
      await user.click(
        screen.getByRole('option', { name: 'Chưa có chủ đề lớn' }),
      )
      expect(adminPage.setQueryParams).toHaveBeenCalledWith(
        { themeId: 'none' },
        { replace: true },
      )
    })
  })

  it('ignores a status or a page it does not know', async () => {
    openAdminPage(ALL, { status: 'DELETED', page: 'abc' })
    useTopics([])
    renderScreen(<TopicListView />)

    await screen.findByText('Không có chủ đề phù hợp')
    expect(Object.fromEntries(requests.at(-1)!)).toEqual({ limit: '12' })
  })

  it.each([
    ['Trạng thái', 'Tạm dừng', { status: 'INACTIVE' }],
    ['Độ khó', 'Khó', { difficulty: 'HARD' }],
  ])('writes the chosen %s to the address', async (label, option, params) => {
    useTopics()
    renderScreen(<TopicListView />)
    const user = userEvent.setup()

    await user.click(await screen.findByRole('combobox', { name: label }))
    await user.click(await screen.findByRole('option', { name: option }))

    expect(adminPage.setQueryParams).toHaveBeenCalledWith(params, {
      replace: true,
    })
  })

  it('offers a retry when the list cannot be loaded', async () => {
    useTopics()
    server.use(
      http.get(
        '*/v1/topic',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderScreen(<TopicListView />)

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )

    expect(await screen.findByText('Hometown')).toBeInTheDocument()
  })

  it.each([
    ['active', hometown, ['Sửa', 'Xem câu hỏi', 'Tạm dừng']],
    ['paused', music, ['Sửa', 'Xem câu hỏi', 'Kích hoạt']],
    ['draft', draft, ['Sửa', 'Xem câu hỏi', 'Kích hoạt', 'Xóa bản nháp']],
  ])('offers what fits an %s topic', async (_, topic, labels) => {
    useTopics([topic])
    renderScreen(<TopicListView />)

    await openMenu(userEvent.setup(), topic.name)

    expect(menuLabels()).toEqual(labels)
  })

  it('shows a reader no add button and no menu', async () => {
    openAdminPage([PERMISSION.TOPIC.LIST])
    useTopics()
    renderScreen(<TopicListView />)

    await screen.findByText('Hometown')
    expect(
      screen.queryByRole('button', { name: /Tùy chọn của/ }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Thêm chủ đề' }),
    ).not.toBeInTheDocument()
  })

  it('opens the questions of a topic from its menu', async () => {
    useTopics()
    renderScreen(<TopicListView />)
    const user = userEvent.setup()

    await openMenu(user, 'Hometown')
    await user.click(screen.getByRole('menuitem', { name: 'Xem câu hỏi' }))

    expect(adminPage.push).toHaveBeenCalledWith(`/admin/topics/${hometown.id}`)
  })

  it('pauses a topic only after the admin confirms', async () => {
    const sent = vi.fn()
    useTopics()
    server.use(
      http.put('*/v1/topic/:id/status', async ({ request, params }) => {
        sent(params.id, await request.json())
        return HttpResponse.json({ success: true, message: 'Topic updated' })
      }),
    )
    renderScreen(<TopicListView />)
    const user = userEvent.setup()

    await openMenu(user, 'Hometown')
    await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
    await confirm(user, 'Để sau')
    expect(sent).not.toHaveBeenCalled()

    await openMenu(user, 'Hometown')
    await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
    await confirm(user, 'Tạm dừng')

    await waitFor(() =>
      expect(sent).toHaveBeenCalledWith(hometown.id, { status: 'INACTIVE' }),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã tạm dừng Hometown')
  })

  it('deletes a draft, and explains why a topic that is no draft stays', async () => {
    useTopics([draft])
    server.use(
      http.delete('*/v1/topic/:id', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'Not a draft',
            errorCode: ErrorCodes.CONFLICT,
          },
          { status: 409 },
        ),
      ),
    )
    renderScreen(<TopicListView />)
    const user = userEvent.setup()

    await openMenu(user, 'Hometown')
    await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
    await confirm(user, 'Xóa chủ đề')

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Chỉ xóa được chủ đề còn là bản nháp.',
      ),
    )
  })

  it('opens the dialogs to add and to edit', async () => {
    useTopics()
    renderScreen(<TopicListView />)
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Thêm chủ đề' }))
    expect(
      await screen.findByRole('dialog', { name: 'Thêm chủ đề' }),
    ).toBeInTheDocument()
    await user.keyboard('{Escape}')

    await openMenu(user, 'Hometown')
    await user.click(screen.getByRole('menuitem', { name: 'Sửa' }))
    const dialog = await screen.findByRole('dialog', { name: 'Sửa chủ đề' })
    expect(within(dialog).getByLabelText('Tên chủ đề')).toHaveValue('Hometown')
  })
})
