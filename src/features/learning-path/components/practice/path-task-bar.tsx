'use client'

import { WorkspaceBar } from '@/components/shared/workspace-bar'
import { usePathTask } from '@/features/learning-path/use-path-task'
import route from '@/routes'
import type { ReactNode } from 'react'
import PathNextStep from './path-next-step'
import SessionSteps from './session-steps'

/** The bar over a question that was opened from the learning path: the way back and the way on. */
export default function PathTaskBar({ action }: { action?: ReactNode }) {
  const { session, task } = usePathTask()

  return (
    <WorkspaceBar
      backHref={route.learningPath}
      backLabel='Về buổi hôm nay'
      action={<PathNextStep fallback={action} />}
    >
      {session && task && (
        <SessionSteps tasks={session.tasks} currentId={task.id} />
      )}
    </WorkspaceBar>
  )
}
