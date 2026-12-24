'use client'

import { OfflinePage } from '@/components/shared/offline-page'
import { RoadClosed } from '@/components/shared/road-closed'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks'
import { Link, usePathname } from '@/i18n/navigation'
import { onSessionExpired } from '@/lib/auth-events'
import route from '@/routes'
import { isPrivatePath } from '@/routes/private-path'
import { useEffect, useState, type ReactNode } from 'react'

/** Asks for a new sign-in when the session ends on a page that needs one. */
export default function SessionGate({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  const pathname = usePathname()
  const [hasExpired, setHasExpired] = useState(false)
  const [wasAuthenticated, setWasAuthenticated] = useState(isAuthenticated)

  if (wasAuthenticated !== isAuthenticated) {
    setWasAuthenticated(isAuthenticated)
    if (isAuthenticated) setHasExpired(false)
  }

  useEffect(() => onSessionExpired(() => setHasExpired(true)), [])

  const isShut =
    hasExpired && !isLoading && !isAuthenticated && isPrivatePath(pathname)
  if (!isShut) return children
  // Without a network the session cannot be renewed, but it is still there
  if (!navigator.onLine) return <OfflinePage />

  const wanted = `${pathname}${window.location.search}`
  return (
    <RoadClosed
      title='Bạn đăng nhập lại giúp mình'
      description='Phiên đăng nhập đã hết hạn. Lộ trình và kết quả của bạn vẫn còn nguyên.'
      action={
        <Button asChild size='xl'>
          <Link href={`${route.login}?returnUrl=${encodeURIComponent(wanted)}`}>
            Đăng nhập
          </Link>
        </Button>
      }
    />
  )
}
