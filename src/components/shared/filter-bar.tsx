'use client'

import SearchInput from '@/components/shared/search-input'
import { cn } from 'cn'
import type { ReactNode } from 'react'

interface FilterBarProps {
  searchPlaceholder?: string
  searchParamKey?: string
  hideSearch?: boolean
  children?: ReactNode
  actions?: ReactNode
  className?: string
}

export function FilterBar({
  searchPlaceholder,
  searchParamKey = 'search',
  hideSearch = false,
  children,
  actions,
  className,
}: FilterBarProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className='flex min-w-0 flex-1 flex-wrap items-center gap-2'>
        {!hideSearch && (
          <SearchInput
            paramKey={searchParamKey}
            placeholder={searchPlaceholder}
            className='w-full sm:w-72'
          />
        )}
        {children}
      </div>
      {actions && (
        <div className='flex flex-wrap items-center gap-2 sm:ml-auto'>
          {actions}
        </div>
      )}
    </div>
  )
}
