'use client'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { usePermission, type PermissionMode } from '@/hooks'
import { MoreHorizontal, type LucideIcon } from 'lucide-react'
import { Fragment } from 'react'

export interface RowActionItem {
  label: string
  icon?: LucideIcon
  permission?: string | readonly string[]
  permissionMode?: PermissionMode
  variant?: 'default' | 'destructive'
  hidden?: boolean
  disabled?: boolean
  separatorBefore?: boolean
  onClick: () => void
}

interface RowActionsProps {
  items: RowActionItem[]
  ariaLabel?: string
}

export function RowActions({ items, ariaLabel = 'Thao tác' }: RowActionsProps) {
  const { can } = usePermission()

  const visibleItems = items.filter(
    (item) => !item.hidden && can(item.permission, item.permissionMode),
  )

  if (visibleItems.length === 0) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type='button'
          variant='ghost'
          size='icon-touch'
          aria-label={ariaLabel}
          onClick={(event) => event.stopPropagation()}
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        className='min-w-52 rounded-xl p-1.5'
        onClick={(event) => event.stopPropagation()}
      >
        {visibleItems.map((item, index) => {
          const Icon = item.icon
          return (
            <Fragment key={item.label}>
              {item.separatorBefore && index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant={item.variant}
                disabled={item.disabled}
                onClick={item.onClick}
                size='touch'
              >
                {Icon && <Icon />}
                {item.label}
              </DropdownMenuItem>
            </Fragment>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
