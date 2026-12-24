import type { LearningPath } from '@/features/learning-path/learning-path.type'
import { mockActivePath } from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FinishWordsButton from './finish-words-button'
import PathTaskBar from './path-task-bar'

const mocks = vi.hoisted(() => ({ search: '' }))

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mocks.search),
}))
vi.mock('@/hooks', () => ({ useAuth: () => ({ isAuthenticated: true }) }))
vi.mock('@/i18n/navigation', () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

const session = mockActivePath.session!

function withTasks(
  changes: Record<string, { done?: boolean; scoring?: boolean }>,
): LearningPath {
  const tasks = session.tasks.map((task) => ({ ...task, ...changes[task.id] }))
  return { ...mockActivePath, session: { ...session, tasks } }
}

function open(taskId: string, path: LearningPath) {
  mocks.search = `from=learning-path&task=${taskId}`
  server.use(
    http.get('*/v1/learning-path/me', () =>
      HttpResponse.json({ success: true, data: path }),
    ),
  )
  render(
    <QueryClientProvider client={new QueryClient()}>
      <PathTaskBar />
      <FinishWordsButton />
    </QueryClientProvider>,
  )
}

describe('a task of the learning path on the practice page', () => {
  beforeEach(() => {
    mocks.search = ''
  })

  it('[AC22] shows the way back and the place in the session', async () => {
    open('task-1', withTasks({}))

    expect(
      screen.getByRole('link', { name: 'Về buổi hôm nay' }),
    ).toHaveAttribute('href', '/learning-path')
    const steps = await screen.findAllByRole('listitem')
    expect(steps).toHaveLength(4)
    expect(steps[0]).toHaveAttribute('aria-current', 'step')
    expect(screen.queryByRole('link', { name: 'Việc tiếp theo' })).toBeNull()
  })

  it('leads to the next task as soon as the answer is sent', async () => {
    open('task-1', withTasks({ 'task-1': { scoring: true } }))

    expect(
      await screen.findByRole('link', { name: 'Việc tiếp theo' }),
    ).toHaveAttribute('href', expect.stringContaining('task=task-2'))
  })

  it('leads back to the path from a session that is finished', async () => {
    const step = mockActivePath.step!
    const finished = {
      ...session,
      tasks: session.tasks.map((task) => ({ ...task, done: true })),
    }
    open('task-4', {
      ...mockActivePath,
      session: null,
      step: {
        ...step,
        stops: [{ ...step.stops[2], state: 'DONE', session: finished }],
      },
    })

    expect(
      await screen.findByRole('link', { name: 'Xong buổi 3' }),
    ).toHaveAttribute('href', '/learning-path')
  })

  it('[AC22] marks the words as learned', async () => {
    const completed = vi.fn()
    open('task-2', withTasks({}))
    server.use(
      http.put('*/v1/learning-path/task/:id/complete', ({ params }) => {
        completed(params.id)
        return HttpResponse.json({
          success: true,
          data: withTasks({ 'task-2': { done: true } }),
        })
      }),
    )

    await userEvent.click(
      await screen.findByRole('button', { name: 'Mình đã ôn xong' }),
    )

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Đã ôn xong' })).toBeDisabled(),
    )
    expect(completed).toHaveBeenCalledWith('task-2')
  })

  it('has no word button on a question to answer', async () => {
    open('task-1', withTasks({}))

    await screen.findAllByRole('listitem')
    expect(screen.queryByRole('button')).toBeNull()
  })
})
