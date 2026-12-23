'use client'

import { Container } from '@/components/layout'
import { BrandLogo } from '@/components/shared/brand-logo'
import { useAuth } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { cn } from 'cn'
import type { ReactNode } from 'react'
import Actions from './actions'
import NavMenu from './nav-menu'
import NavBar from './navbar'

interface HeaderProps {
  notifications?: ReactNode
  /** Pages without a bottom bar need the page links on phones too */
  withNavMenu?: boolean
  className?: string
}

export default function Header({
  notifications,
  withNavMenu = false,
  className,
}: HeaderProps) {
  const { isAuthenticated } = useAuth()

  return (
    <header
      className={cn(
        'bg-card sticky top-0 z-50 h-15 shrink-0 border-b md:h-18',
        className,
      )}
    >
      <Container className='h-full py-0' contentClassName='h-full'>
        <div className='flex h-full items-center justify-between gap-2'>
          <Link href={isAuthenticated ? route.learningPath : route.home}>
            <BrandLogo />
          </Link>
          <NavBar className='hidden md:flex' />
          <div className='flex items-center gap-1.5'>
            <Actions notifications={notifications} />
            {withNavMenu && <NavMenu className='md:hidden' />}
          </div>
        </div>
      </Container>
    </header>
  )
}
