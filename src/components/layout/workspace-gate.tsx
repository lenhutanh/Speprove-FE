'use client'

import { FullPageLoading } from '@/components/shared/loading'
import { useAuth, useNavigate } from '@/hooks'
import { usePathname } from '@/i18n/navigation'
import { AUTH_PATHS, getStartPath, isInWorkspace } from '@/routes/workspace'
import { useEffect, type ReactNode } from 'react'

/** Sends a signed-in person who opened a page of the other workspace back to their own. */
export default function WorkspaceGate({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const pathname = usePathname()
  const navigate = useNavigate(false)
  const startPath =
    user && !AUTH_PATHS.includes(pathname) && !isInWorkspace(user, pathname)
      ? getStartPath(user)
      : null

  useEffect(() => {
    if (startPath) navigate(startPath, { replace: true })
  }, [startPath, navigate])

  return startPath ? <FullPageLoading show /> : children
}
