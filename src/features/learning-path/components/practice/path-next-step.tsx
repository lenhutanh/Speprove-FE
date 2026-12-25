'use client'

import { Button } from '@/components/ui/button'
import { SESSION_KIND } from '@/features/learning-path/learning-path.constants'
import {
  nextTask,
  sessionName,
  taskHref,
} from '@/features/learning-path/learning-path.util'
import { usePathTask } from '@/features/learning-path/use-path-task'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import type { ComponentProps, ReactNode } from 'react'

interface PathNextStepProps {
  size?: ComponentProps<typeof Button>['size']
  /** Shown while the current task is still to do, or outside the learning path */
  fallback?: ReactNode
}

/** The way on from a task of the learning path that was sent: the next question, back to the review, or back to the path. */
export default function PathNextStep({
  size = 'touch',
  fallback = null,
}: PathNextStepProps) {
  const { session, task } = usePathTask()
  const isSent = task?.done || task?.scoring
  const isReview = session?.kind === SESSION_KIND.REVIEW
  if (isReview && isSent) {
    return (
      <Button asChild size={size}>
        <Link href={route.learningPath}>Về buổi ôn</Link>
      </Button>
    )
  }

  const next = session && isSent ? nextTask(session) : undefined

  if (next) {
    return (
      <Button asChild size={size}>
        <Link href={taskHref(next)!}>Câu tiếp theo</Link>
      </Button>
    )
  }
  if (session?.tasks.every(({ done }) => done)) {
    return (
      <Button asChild size={size}>
        <Link href={route.learningPath}>
          Xong {sessionName(session).toLowerCase()}
        </Link>
      </Button>
    )
  }
  return fallback
}
