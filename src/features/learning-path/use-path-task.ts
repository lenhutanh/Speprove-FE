'use client'

import { FROM_PATH } from '@/features/learning-path/learning-path.constants'
import { useLearningPathQuery } from '@/features/learning-path/learning-path.query'
import type {
  PathSession,
  PathTask,
} from '@/features/learning-path/learning-path.type'
import { findSession } from '@/features/learning-path/learning-path.util'
import { useAuth } from '@/hooks'
import { useSearchParams } from 'next/navigation'

interface CurrentPathTask {
  isFromPath: boolean
  session: PathSession | undefined
  task: PathTask | undefined
}

/** The task of the learning path that opened this page, from its address. */
export function usePathTask(): CurrentPathTask {
  const searchParams = useSearchParams()
  const { isAuthenticated } = useAuth()
  const isFromPath = searchParams.get('from') === FROM_PATH
  const taskId = searchParams.get('task')

  const { data } = useLearningPathQuery({
    enabled: isFromPath && isAuthenticated,
  })
  const session = findSession(data?.data, taskId)

  return {
    isFromPath,
    session,
    task: session?.tasks.find((item) => item.id === taskId),
  }
}
