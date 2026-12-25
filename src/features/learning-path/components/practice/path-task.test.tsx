import type { LearningPath } from '@/features/learning-path/learning-path.type'
import {
  mockActivePath,
  mockReviewSession,
} from '@/testing/fixtures/learning-path'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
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
      <PathTaskBar action='5 credit' />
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
    expect(steps).toHaveLength(3)
    expect(steps[0]).toHaveAttribute('aria-current', 'step')
    expect(screen.queryByRole('link', { name: 'Câu tiếp theo' })).toBeNull()
    expect(screen.getByText('5 credit')).toBeInTheDocument()
  })

  it('leads to the next question as soon as the answer is sent', async () => {
    open('task-1', withTasks({ 'task-1': { scoring: true } }))

    expect(
      await screen.findByRole('link', { name: 'Câu tiếp theo' }),
    ).toHaveAttribute('href', expect.stringContaining('task=task-2'))
  })

  it('leads back to the path from a session that is finished', async () => {
    const step = mockActivePath.step!
    const finished = {
      ...session,
      tasks: session.tasks.map((task) => ({ ...task, done: true })),
    }
    open('task-3', {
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

  it('[learning-path-v2 AC53] leads back to the review, whatever was repeated', async () => {
    open('review-2', { ...mockActivePath, session: mockReviewSession })

    expect(
      await screen.findByRole('link', { name: 'Về buổi ôn' }),
    ).toHaveAttribute('href', '/learning-path')
  })

  it('[learning-path-v2 AC52] leads back to the path from a question of the list', async () => {
    open('', mockActivePath)

    expect(
      await screen.findByRole('link', { name: 'Về lộ trình' }),
    ).toHaveAttribute('href', '/learning-path')
    expect(screen.queryByRole('listitem')).toBeNull()
  })
})
