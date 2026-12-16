'use client'

import SearchInput from '@/components/shared/search-input'
import { cn } from 'cn'
import type { ReactNode } from 'react'

interface FilterBarProps {
  searchPlaceholder?: string
  searchParamKey?: string
  hideSearch?: boolean
  children?: ReactNode
  className?: string
}

export function FilterBar({
  searchPlaceholder,
  searchParamKey = 'search',
  hideSearch = false,
  children,
  className,
}: FilterBarProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between',
        className,
      )}
    >
      {!hideSearch && (
        <SearchInput
          paramKey={searchParamKey}
          placeholder={searchPlaceholder}
          className='w-full sm:w-72'
        />
      )}
      {children && (
        <div className='flex flex-wrap items-center gap-2'>{children}</div>
      )}
    </div>
  )
}
