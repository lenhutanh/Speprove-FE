'use client'

import { fullLogo, fullLogoDark } from '@/assets'
import { Container } from '@/components/layout'
import { HEADER_HEIGHT } from '@/constants'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import Image from 'next/image'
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
              <Image
                src={fullLogo}
                alt='Speprove Logo'
                height={32}
                width={167}
                priority
                className='h-auto w-28 sm:w-42 dark:hidden'
              />
              <Image
                src={fullLogoDark}
                alt='Speprove Logo'
                height={32}
                width={167}
                priority
                className='hidden h-auto w-28 sm:w-42 dark:block'
              />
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
