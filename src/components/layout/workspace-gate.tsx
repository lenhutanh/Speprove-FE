'use client'

import { FullPageLoading } from '@/components/shared/loading'
import { useAuth, useNavigate } from '@/hooks'
import { usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { AUTH_PATHS, getStartPath, isInWorkspace } from '@/routes/workspace'
import { useEffect, useState, type ReactNode } from 'react'

/** Sends a signed-in person who opened a guest page or a page of the other workspace back to their own. */
export default function WorkspaceGate({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const pathname = usePathname()
  const navigate = useNavigate(false)
  const [arrival, setArrival] = useState({ pathname, signedIn: !!user })
  if (arrival.pathname !== pathname) setArrival({ pathname, signedIn: !!user })

  // Whoever signs in on such a page is sent on by the page itself
  const isOutside = AUTH_PATHS.includes(pathname)
    ? arrival.signedIn && pathname !== route.authCallback
    : !!user && !isInWorkspace(user, pathname)
  const startPath = user && isOutside ? getStartPath(user) : null

  useEffect(() => {
    if (startPath) navigate(startPath, { replace: true })
  }, [startPath, navigate])

  return startPath ? <FullPageLoading show /> : children
}
