'use client'

import { AppPagination } from '@/components/shared/pagination'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { useMobile } from '@/hooks'
import type { PaginationMeta } from '@/types/api.type'
import type { ReactNode } from 'react'

interface SplitViewProps {
  listTitle: ReactNode
  listAction?: ReactNode
  listToolbar?: ReactNode
  listBody: ReactNode
  listMeta?: PaginationMeta
  onListPageChange?: (page: number) => void
  detailTitle: ReactNode
  detailAction?: ReactNode
  detailBody: ReactNode
  mobileDetailOpen: boolean
  onMobileDetailOpenChange: (open: boolean) => void
}

export function SplitView({
  listTitle,
  listAction,
  listToolbar,
  listBody,
  listMeta,
  onListPageChange,
  detailTitle,
  detailAction,
  detailBody,
  mobileDetailOpen,
  onMobileDetailOpenChange,
}: SplitViewProps) {
  const isMobile = useMobile()

  return (
    <div className='grid min-w-0 gap-4 md:grid-cols-12'>
      <Card className='flex min-w-0 flex-col overflow-hidden md:col-span-5 md:h-[600px]'>
        <CardHeader className='shrink-0 space-y-3 pb-3'>
          <div className='flex items-center justify-between gap-2'>
            <CardTitle className='text-base'>{listTitle}</CardTitle>
            {listAction}
          </div>
          {listToolbar}
        </CardHeader>
        <CardContent className='flex min-h-0 flex-1 flex-col gap-3'>
          <ScrollArea className='h-80 min-h-0 w-full pr-3 md:h-auto md:flex-1 [&_[data-slot=scroll-area-viewport]>div]:!block'>
            {listBody}
          </ScrollArea>

          {listMeta && listMeta.totalPages > 1 && onListPageChange && (
            <div className='border-border shrink-0 border-t pt-3'>
              <AppPagination meta={listMeta} onPageChange={onListPageChange} />
            </div>
          )}
        </CardContent>
      </Card>

      <Card className='hidden min-w-0 flex-col overflow-hidden md:col-span-7 md:flex md:h-[600px]'>
        <CardHeader className='flex shrink-0 flex-row items-center justify-between space-y-0 pb-3'>
          <CardTitle className='text-base'>{detailTitle}</CardTitle>
          {detailAction}
        </CardHeader>
        <CardContent className='flex min-h-0 flex-1 flex-col'>
          <ScrollArea className='min-h-0 w-full flex-1 pr-3 [&_[data-slot=scroll-area-viewport]>div]:!block'>
            {detailBody}
          </ScrollArea>
        </CardContent>
      </Card>

      <Drawer
        open={isMobile && mobileDetailOpen}
        onOpenChange={onMobileDetailOpenChange}
      >
        <DrawerContent className='max-h-[85vh]'>
          <DrawerHeader className='flex flex-row items-center justify-between gap-2 text-left'>
            <DrawerTitle className='truncate text-base'>
              {detailTitle}
            </DrawerTitle>
            {detailAction}
          </DrawerHeader>
          <div className='overflow-y-auto px-4 pb-6'>{detailBody}</div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

export function SplitViewSkeleton() {
  return (
    <div className='grid min-w-0 gap-4 md:grid-cols-12'>
      <Skeleton className='h-96 w-full rounded-xl md:col-span-5 md:h-[600px]' />
      <Skeleton className='hidden w-full rounded-xl md:col-span-7 md:block md:h-[600px]' />
    </div>
  )
}
