import { ErrorCodes } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { openAdminPage, stubPointerApis } from '@/testing/admin-page'
import {
  mockThemeOverview,
  mockThemes,
  mockTopics,
} from '@/testing/fixtures/question-bank'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { TopicFormDialog } from './topic-form-dialog'

vi.mock(
  '@/hooks',
  async () => (await import('@/testing/admin-page')).mockAdminHooks,
)
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeAll(stubPointerApis)

async function pickDifficulty(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) {
  await user.click(screen.getByRole('combobox', { name: /Độ khó/ }))
  await user.click(await screen.findByRole('option', { name }))
}

function renderDialog(topic?: (typeof mockTopics)[number]) {
  const onOpenChange = vi.fn()
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <TopicFormDialog open onOpenChange={onOpenChange} topic={topic} />
    </QueryClientProvider>,
  )
  return { onOpenChange }
}

describe('TopicFormDialog', () => {
  beforeEach(() => openAdminPage([PERMISSION.TOPIC.LIST]))

  it('creates a topic from the trimmed name and closes', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/topic', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({ success: true, message: 'Đã tạo', data: {} })
      }),
    )
    const { onOpenChange } = renderDialog()
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/Tên chủ đề/), '  Weather  ')
    await user.click(screen.getByRole('button', { name: 'Thêm chủ đề' }))

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false))
    expect(body).toHaveBeenCalledWith({
      name: 'Weather',
      difficulty: 'MEDIUM',
    })
    expect(toast.success).toHaveBeenCalledWith(
      'Đã thêm Weather, đang là bản nháp',
    )
  })

  it('has the add tab and the JSON tab for a new topic, and no tabs when editing', () => {
    const first = render(
      <QueryClientProvider client={new QueryClient()}>
        <TopicFormDialog open onOpenChange={vi.fn()} />
      </QueryClientProvider>,
    )
    expect(screen.getByRole('tab', { name: 'Một chủ đề' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tab', { name: 'Nhập từ JSON' })).toBeEnabled()
    first.unmount()

    renderDialog(mockTopics[0])
    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
  })

  it('imports a list of names from JSON and reports created and reused', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/topic/import', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json(
          { success: true, data: { created: 2, reused: 1 } },
          { status: 201 },
        )
      }),
    )
    renderDialog()
    const user = userEvent.setup()

    await user.click(screen.getByRole('tab', { name: 'Nhập từ JSON' }))
    const panel = screen.getByRole('tabpanel')
    await pickDifficulty(user, 'Khó')
    await user.click(within(panel).getByRole('button', { name: 'Chèn mẫu' }))
    await user.click(
      within(panel).getByRole('button', { name: 'Nhập 3 chủ đề' }),
    )

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({
        names: ['Hometown', 'Music', 'Travel'],
        difficulty: 'HARD',
      }),
    )
    expect(
      await within(panel).findByText(
        'Đã tạo 2 chủ đề nháp, giữ nguyên 1 chủ đề đã có.',
      ),
    ).toBeInTheDocument()
  })

  it('does not send an empty name', async () => {
    const body = vi.fn()
    server.use(
      http.post('*/v1/topic', () => {
        body()
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    renderDialog()

    await userEvent.click(screen.getByRole('button', { name: 'Thêm chủ đề' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(body).not.toHaveBeenCalled()
  })

  it('keeps the dialog open and shows the error when the request fails', async () => {
    server.use(
      http.post('*/v1/topic', () =>
        HttpResponse.json(
          {
            success: false,
            message: 'Topic already exists',
            errorCode: ErrorCodes.DUPLICATE_ENTRY,
          },
          { status: 409 },
        ),
      ),
    )
    const { onOpenChange } = renderDialog()
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/Tên chủ đề/), 'Weather')
    await user.click(screen.getByRole('button', { name: 'Thêm chủ đề' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Đã có chủ đề tên này rồi.',
    )
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
  })

  it('edits only when the name or the difficulty changed', async () => {
    const body = vi.fn()
    server.use(
      http.put('*/v1/topic/:id', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({ success: true, message: 'Đã lưu', data: {} })
      }),
    )
    renderDialog(mockTopics[0])
    const user = userEvent.setup()
    const save = screen.getByRole('button', { name: 'Lưu thay đổi' })
    expect(save).toBeDisabled()

    await user.clear(screen.getByLabelText(/Tên chủ đề/))
    await user.type(screen.getByLabelText(/Tên chủ đề/), 'Home')
    await user.click(save)

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({ name: 'Home', difficulty: 'EASY' }),
    )
  })

  describe('[learning-path-v2 AC2] theme', () => {
    const [travel, energy, law] = mockThemes
    const body = vi.fn()
    const record = async ({ request }: { request: Request }) => {
      body(await request.json())
      return HttpResponse.json({
        success: true,
        data: { created: 1, reused: 0 },
      })
    }

    beforeEach(() => {
      openAdminPage([PERMISSION.TOPIC.LIST, PERMISSION.THEME.LIST])
      server.use(
        http.get('*/v1/theme', () =>
          HttpResponse.json({ success: true, data: mockThemeOverview }),
        ),
        http.post('*/v1/topic', record),
        http.post('*/v1/topic/import', record),
        http.put('*/v1/topic/:id', record),
      )
    })

    const pickTheme = async (
      user: ReturnType<typeof userEvent.setup>,
      name: string,
    ) => {
      await user.click(
        await screen.findByRole('combobox', { name: /Chủ đề lớn/ }),
      )
      await user.click(await screen.findByRole('option', { name }))
    }

    it('goes with a new topic, and a hidden theme is not offered', async () => {
      renderDialog()
      const user = userEvent.setup()

      await user.type(screen.getByLabelText(/Tên chủ đề/), 'Weather')
      await pickTheme(user, energy.name)
      await user.click(screen.getByRole('combobox', { name: /Chủ đề lớn/ }))
      expect(
        screen.queryByRole('option', { name: new RegExp(law.name) }),
      ).not.toBeInTheDocument()
      await user.keyboard('{Escape}')
      await user.click(screen.getByRole('button', { name: 'Thêm chủ đề' }))

      await waitFor(() =>
        expect(body).toHaveBeenCalledWith({
          name: 'Weather',
          difficulty: 'MEDIUM',
          themeId: energy.id,
        }),
      )
    })

    it('can be taken away, also when the theme is hidden now', async () => {
      renderDialog({
        ...mockTopics[0],
        theme: { id: law.id, name: law.name },
      })
      const user = userEvent.setup()

      const field = screen.getByRole('combobox', { name: /Chủ đề lớn/ })
      expect(field).toHaveTextContent(law.name)
      await waitFor(() =>
        expect(field).toHaveTextContent(`${law.name} (đang ẩn)`),
      )
      await pickTheme(user, 'Chưa có chủ đề lớn')
      await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

      await waitFor(() =>
        expect(body).toHaveBeenCalledWith({
          name: 'Hometown',
          difficulty: 'EASY',
          themeId: null,
        }),
      )
    })

    it('goes by its code with the names of an import', async () => {
      renderDialog()
      const user = userEvent.setup()

      await user.click(screen.getByRole('tab', { name: 'Nhập từ JSON' }))
      await pickTheme(user, travel.name)
      await user.click(screen.getByRole('button', { name: 'Chèn mẫu' }))
      await user.click(screen.getByRole('button', { name: 'Nhập 3 chủ đề' }))

      await waitFor(() =>
        expect(body).toHaveBeenCalledWith({
          names: ['Hometown', 'Music', 'Travel'],
          difficulty: 'MEDIUM',
          theme: 'travel',
        }),
      )
    })

    it('is not shown to an account that may not read themes', () => {
      openAdminPage([PERMISSION.TOPIC.LIST])
      renderDialog()

      expect(
        screen.queryByRole('combobox', { name: /Chủ đề lớn/ }),
      ).not.toBeInTheDocument()
    })
  })

  it('changes the difficulty alone', async () => {
    const body = vi.fn()
    server.use(
      http.put('*/v1/topic/:id', async ({ request }) => {
        body(await request.json())
        return HttpResponse.json({ success: true, message: 'Đã lưu', data: {} })
      }),
    )
    renderDialog(mockTopics[0])
    const user = userEvent.setup()

    await pickDifficulty(user, 'Khó')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(body).toHaveBeenCalledWith({
        name: 'Hometown',
        difficulty: 'HARD',
      }),
    )
  })
})
