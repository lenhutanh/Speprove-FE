'use client'

import {
  Carousel,
  CarouselContent,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { TabsList, tabsListVariants } from '@/components/ui/tabs'
import type { VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import type * as React from 'react'

interface ScrollableTabsListProps
  extends
    React.ComponentProps<typeof TabsList>,
    VariantProps<typeof tabsListVariants> {
  containerClassName?: string
}

export function ScrollableTabsList({
  className,
  variant = 'default',
  containerClassName,
  children,
  ...props
}: ScrollableTabsListProps) {
  return (
    <div className={cn('w-fit max-w-full', containerClassName)}>
      <TabsList
        variant={variant}
        className={cn('block h-auto w-fit max-w-full p-[3px]', className)}
        {...props}
      >
        <Carousel
          opts={{ align: 'start', dragFree: true, containScroll: 'trimSnaps' }}
          onKeyDownCapture={() => {}}
          className='w-full'
        >
          <CarouselContent className='ml-0 gap-1 [&>[data-slot=tabs-trigger]]:flex-none'>
            {children}
          </CarouselContent>
          <CarouselPrevious
            type='button'
            className='left-1 z-10 size-6 shadow-md disabled:hidden'
          />
          <CarouselNext
            type='button'
            className='right-1 z-10 size-6 shadow-md disabled:hidden'
          />
        </Carousel>
      </TabsList>
    </div>
  )
}
