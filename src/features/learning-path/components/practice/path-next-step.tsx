'use client'

import { Button } from '@/components/ui/button'
import { nextTask, taskHref } from '@/features/learning-path/learning-path.util'
import { usePathTask } from '@/features/learning-path/use-path-task'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import type { ComponentProps, ReactNode } from 'react'

interface PathNextStepProps {
  size?: ComponentProps<typeof Button>['size']
  /** Shown while the current task is still to do, or outside the learning path */
  fallback?: ReactNode
}

/** The way on from a task of the learning path that was sent: the next task, or back to the path. */
export default function PathNextStep({
  size = 'touch',
  fallback = null,
}: PathNextStepProps) {
  const { session, task } = usePathTask()
  const isSent = task?.done || task?.scoring
  const next = session && isSent ? nextTask(session) : undefined

  if (next) {
    return (
      <Button asChild size={size}>
        <Link href={taskHref(next)!}>Việc tiếp theo</Link>
      </Button>
    )
  }
  if (session?.tasks.every(({ done }) => done)) {
    return (
      <Button asChild size={size}>
        <Link href={route.learningPath}>Xong buổi {session.order}</Link>
      </Button>
    )
  }
  return fallback
}
