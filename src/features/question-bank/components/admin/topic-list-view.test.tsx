import { CONTENT_STATUS } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import messages from '@/messages/vi.json'
import { mockTopics } from '@/testing/fixtures/question-bank'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { TopicListView } from './topic-list-view'

const permissions = new Set<string>()
let urlParams: Record<string, string> = {}
const setQueryParams = vi.fn()
const push = vi.fn()

vi.mock('@/hooks', () => ({
  usePermission: () => ({
    can: (permission?: string | readonly string[]) =>
      !permission || permissions.has(String(permission)),
  }),
  useQueryParams: () => ({
    paramsObj: urlParams,
    setQueryParams,
    createQueryString: () => '',
  }),
  useDebounce: (value: unknown) => value,
}))
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push }),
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
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.hasPointerCapture = vi.fn()
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
})

const requests: URLSearchParams[] = []
const useTopics = (data = mockTopics, meta?: object) =>
  server.use(
    http.get('*/v1/topic', ({ request }) => {
      requests.push(new URL(request.url).searchParams)
      return HttpResponse.json({ success: true, data, meta })
    }),
  )

function renderView() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <NextIntlClientProvider locale='vi' messages={messages}>
      <QueryClientProvider client={queryClient}>
        <TopicListView />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

async function openMenu(user: ReturnType<typeof userEvent.setup>, at = 0) {
  await screen.findByText(mockTopics[0].name)
  await user.click(screen.getAllByRole('button', { name: 'Thao tác' })[at])
}

const menuLabels = () =>
  screen.getAllByRole('menuitem').map((item) => item.textContent)

describe('TopicListView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    permissions.clear()
    requests.length = 0
    urlParams = {}
    push.mockReset()
    permissions.add(PERMISSION.TOPIC.CREATE)
    permissions.add(PERMISSION.TOPIC.UPDATE)
    permissions.add(PERMISSION.TOPIC.DELETE)
    permissions.add(PERMISSION.QUESTION.LIST)
    permissions.add(PERMISSION.QUESTION.CREATE)
  })

  it('shows every topic with its number, slug, status and created date', async () => {
    useTopics()
    renderView()

    expect(await screen.findByText('Hometown')).toBeInTheDocument()
    expect(screen.getByText('Music')).toBeInTheDocument()
    expect(screen.getByText('hometown')).toBeInTheDocument()
    expect(screen.getByText('Hoạt động')).toBeInTheDocument()
    expect(screen.getByText('Tạm dừng')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(
      screen.getByText(
        new Date(mockTopics[0].createdAt!).toLocaleDateString('vi-VN'),
      ),
    ).toBeInTheDocument()
  })

  it('numbers the rows after the page it is on', async () => {
    urlParams = { page: '2' }
    useTopics(mockTopics, {
      page: 2,
      limit: 12,
      total: 14,
      totalPages: 2,
      hasNext: false,
      hasPrev: true,
    })
    renderView()

    expect(await screen.findByText('13')).toBeInTheDocument()
    expect(screen.getByText('14')).toBeInTheDocument()
  })

  it('asks the backend for the search, the status and the page that are in the URL', async () => {
    urlParams = { search: ' mu ', status: 'ACTIVE', page: '3' }
    useTopics([])
    renderView()

    await screen.findByText('Không có chủ đề phù hợp')
    const sent = requests.at(-1)
    expect(sent?.get('search')).toBe('mu')
    expect(sent?.get('status')).toBe('ACTIVE')
    expect(sent?.get('page')).toBe('3')
    expect(sent?.get('limit')).toBe('12')
  })

  it('ignores a status or a page it does not know', async () => {
    urlParams = { status: 'DELETED', page: 'abc' }
    useTopics([])
    renderView()

    await screen.findByText('Chưa có chủ đề nào')
    expect(requests.at(-1)?.has('status')).toBe(false)
    expect(requests.at(-1)?.has('page')).toBe(false)
  })

  it('writes the chosen status to the URL', async () => {
    useTopics()
    renderView()
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('combobox', { name: 'Trạng thái' }),
    )
    await user.click(await screen.findByRole('option', { name: 'Tạm dừng' }))

    expect(setQueryParams).toHaveBeenCalledWith(
      { status: CONTENT_STATUS.INACTIVE },
      { replace: true },
    )
  })

  it('shows the difficulty, filters by it and puts the filter in the URL', async () => {
    urlParams = { difficulty: 'EASY' }
    useTopics([mockTopics[0]])
    renderView()
    const user = userEvent.setup()

    const row = (await screen.findByText('Hometown')).closest('tr')!
    expect(within(row).getByText('Dễ')).toBeInTheDocument()
    expect(requests.at(-1)?.get('difficulty')).toBe('EASY')

    await user.click(screen.getByRole('combobox', { name: 'Độ khó' }))
    await user.click(await screen.findByRole('option', { name: 'Khó' }))
    expect(setQueryParams).toHaveBeenCalledWith(
      { difficulty: 'HARD' },
      { replace: true },
    )
  })

  it('shows the empty state, and offers a retry on an error', async () => {
    useTopics([])
    const first = renderView()
    expect(await screen.findByText('Chưa có chủ đề nào')).toBeInTheDocument()
    first.unmount()

    useTopics()
    server.use(
      http.get(
        '*/v1/topic',
        () => HttpResponse.json({ success: false }, { status: 500 }),
        { once: true },
      ),
    )
    renderView()

    await userEvent.click(
      await screen.findByRole('button', { name: 'Thử lại' }),
    )

    expect(await screen.findByText('Hometown')).toBeInTheDocument()
  })

  it('offers every action to an admin with every permission, in order', async () => {
    useTopics()
    renderView()
    const user = userEvent.setup()

    await openMenu(user)

    expect(menuLabels()).toEqual(['Chỉnh sửa', 'Tạm dừng', 'Xem câu hỏi'])
  })

  it('offers Kích hoạt, not Tạm dừng, on a topic that is off', async () => {
    useTopics()
    renderView()
    const user = userEvent.setup()

    await openMenu(user, 1)

    expect(menuLabels()).toContain('Kích hoạt')
    expect(menuLabels()).not.toContain('Tạm dừng')
  })

  it('offers Kích hoạt and Xóa bản nháp on a draft, and shows its badge', async () => {
    useTopics([{ ...mockTopics[0], status: CONTENT_STATUS.DRAFT }])
    renderView()
    const user = userEvent.setup()

    expect(await screen.findByText('Bản nháp')).toBeInTheDocument()
    await openMenu(user)

    expect(menuLabels()).toEqual([
      'Chỉnh sửa',
      'Kích hoạt',
      'Xóa bản nháp',
      'Xem câu hỏi',
    ])
  })

  it('activates a draft after the admin confirms', async () => {
    const statusCalls = vi.fn()
    useTopics([{ ...mockTopics[0], status: CONTENT_STATUS.DRAFT }])
    server.use(
      http.put('*/v1/topic/:id/status', async ({ request }) => {
        statusCalls(await request.json())
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderView()
    const user = userEvent.setup()

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Kích hoạt' }))
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Kích hoạt',
      }),
    )

    await waitFor(() =>
      expect(statusCalls).toHaveBeenCalledWith({ status: 'ACTIVE' }),
    )
  })

  it('deletes a draft only after the admin confirms, and sends nothing on cancel', async () => {
    const deleteCalls = vi.fn()
    useTopics([{ ...mockTopics[0], status: CONTENT_STATUS.DRAFT }])
    server.use(
      http.delete('*/v1/topic/:id', ({ params }) => {
        deleteCalls(params.id)
        return HttpResponse.json({ success: true, data: null })
      }),
    )
    renderView()
    const user = userEvent.setup()

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
    let dialog = await screen.findByRole('alertdialog')
    expect(within(dialog).getByText(/"Hometown"/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Hủy' }))
    expect(deleteCalls).not.toHaveBeenCalled()

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Xóa bản nháp' }))
    dialog = await screen.findByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: 'Xóa' }))

    await waitFor(() =>
      expect(deleteCalls).toHaveBeenCalledWith(mockTopics[0].id),
    )
  })

  it('does not offer to delete a topic that is live', async () => {
    useTopics()
    renderView()
    const user = userEvent.setup()

    await openMenu(user)
    expect(menuLabels()).not.toContain('Xóa bản nháp')
  })

  it('hides the actions the admin has no permission for, and the whole menu when none is left', async () => {
    permissions.delete(PERMISSION.TOPIC.UPDATE)
    permissions.delete(PERMISSION.TOPIC.DELETE)
    useTopics()
    renderView()
    const user = userEvent.setup()

    await openMenu(user)
    expect(menuLabels()).toEqual(['Xem câu hỏi'])
  })

  it('shows no menu and no add button to a reader', async () => {
    permissions.clear()
    useTopics()
    renderView()

    await screen.findByText('Hometown')
    expect(
      screen.queryByRole('button', { name: 'Thao tác' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Thêm chủ đề/ }),
    ).not.toBeInTheDocument()
  })

  it('goes to the page of the topic', async () => {
    useTopics()
    renderView()
    const user = userEvent.setup()

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Xem câu hỏi' }))

    expect(push).toHaveBeenCalledWith(`/admin/topics/${mockTopics[0].id}`)
  })

  it('asks before it turns a topic off, and sends nothing when the admin cancels', async () => {
    const statusCalls = vi.fn()
    useTopics()
    server.use(
      http.put('*/v1/topic/:id/status', async ({ request }) => {
        statusCalls(await request.json())
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderView()
    const user = userEvent.setup()

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))

    const dialog = await screen.findByRole('alertdialog')
    expect(within(dialog).getByText(/"Hometown"/)).toBeInTheDocument()
    expect(within(dialog).getByText(/forecast/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Hủy' }))

    expect(statusCalls).not.toHaveBeenCalled()
  })

  it('turns the topic off after the admin confirms', async () => {
    const statusCalls = vi.fn()
    useTopics()
    server.use(
      http.put('*/v1/topic/:id/status', async ({ request, params }) => {
        statusCalls(params.id, await request.json())
        return HttpResponse.json({
          success: true,
          message: 'Đã tắt chủ đề',
          data: {},
        })
      }),
    )
    renderView()
    const user = userEvent.setup()

    await openMenu(user)
    await user.click(screen.getByRole('menuitem', { name: 'Tạm dừng' }))
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Tạm dừng',
      }),
    )

    await waitFor(() =>
      expect(statusCalls).toHaveBeenCalledWith(mockTopics[0].id, {
        status: 'INACTIVE',
      }),
    )
    expect(toast.success).toHaveBeenCalledWith('Đã tắt chủ đề')
  })

  it('shows the error of a refused status change', async () => {
    useTopics()
    server.use(
      http.put('*/v1/topic/:id/status', () =>
        HttpResponse.json(
          { success: false, message: 'Topic not found' },
          { status: 404 },
        ),
      ),
    )
    renderView()
    const user = userEvent.setup()

    await openMenu(user, 1)
    await user.click(screen.getByRole('menuitem', { name: 'Kích hoạt' }))
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Kích hoạt',
      }),
    )

    await waitFor(() => expect(toast.error).toHaveBeenCalled())
  })

  it('adds a topic from the dialog', async () => {
    const created = vi.fn()
    useTopics()
    server.use(
      http.post('*/v1/topic', async ({ request }) => {
        created(await request.json())
        return HttpResponse.json({ success: true, data: {} }, { status: 201 })
      }),
    )
    renderView()
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: /Thêm chủ đề/ }))
    await user.type(await screen.findByLabelText(/Tên chủ đề/), '  Travel ')
    await user.click(screen.getByRole('button', { name: 'Thêm chủ đề' }))

    await waitFor(() =>
      expect(created).toHaveBeenCalledWith({
        name: 'Travel',
        difficulty: 'MEDIUM',
      }),
    )
  })
})
