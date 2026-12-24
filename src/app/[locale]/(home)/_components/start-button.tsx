'use client'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'

/** Guests create an account, a learner goes on with the path. */
export function StartButton({ children }: { children: string }) {
  const { isAuthenticated } = useAuth()

  return (
    <Button asChild size='xl' className='h-14 text-[17px]'>
      <Link href={isAuthenticated ? route.learningPath : route.register}>
        {isAuthenticated ? 'Mở lộ trình của mình' : children}
      </Link>
    </Button>
  )
}
