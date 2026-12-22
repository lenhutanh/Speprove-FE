'use client'

import { Container } from '@/components/layout'
import { BrandLogo } from '@/components/shared/brand-logo'
import { HEADER_HEIGHT } from '@/constants'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import type { ReactNode } from 'react'
import Actions from './actions'
import MobileMenu from './mobile-menu'
import NavBar from './navbar'
import PointsBadge from './points-badge'
import ThemeToggle from './theme-toggle'

export default function Header({
  notifications,
}: {
  notifications?: ReactNode
}) {
  return (
    <header
      className='bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 border-b backdrop-blur'
      style={{ height: `${HEADER_HEIGHT}px` }}
    >
      <Container className='h-full py-0' contentClassName='h-full'>
        <div className='flex h-full items-center justify-between gap-2'>
          <div className='flex items-center gap-12'>
            <Link href={route.home}>
              <BrandLogo />
            </Link>
            {/* Desktop nav */}
            <div className='hidden md:block'>
              <NavBar />
            </div>
          </div>

          <div className='flex items-center gap-1.5 sm:gap-3'>
            <PointsBadge />
            {notifications}
            <ThemeToggle />
            {/* Desktop actions */}
            <div className='hidden md:flex'>
              <Actions />
            </div>
            {/* Mobile hamburger */}
            <div className='md:hidden'>
              <MobileMenu />
            </div>
          </div>
        </div>
      </Container>
    </header>
  )
}
