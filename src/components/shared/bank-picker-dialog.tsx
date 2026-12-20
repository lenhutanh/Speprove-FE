'use client'

import { EmptyState } from '@/components/shared/empty-state'
import { AppPagination } from '@/components/shared/pagination'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import type { PaginationMeta } from '@/types/api.type'
import { Inbox, Loader2, Search, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export interface BankPickerOption {
  id: string
  label: string
  meta?: ReactNode
  disabledReason?: string
}

interface BankPickerPanelProps {
  searchPlaceholder?: string
  filter?: ReactNode
  options: BankPickerOption[]
  existingIds?: Set<string>
  isLoading?: boolean
  isSubmitting?: boolean
  searchValue: string
  onSearchChange: (value: string) => void
  meta?: PaginationMeta
  onPageChange?: (page: number) => void
  onConfirm: (selectedIds: string[]) => Promise<void>
  onCancel: () => void
}

interface BankPickerDialogProps extends Omit<BankPickerPanelProps, 'onCancel'> {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
}

export function BankPickerPanel({
  searchPlaceholder = 'Tìm kiếm...',
  filter,
  options,
  existingIds,
  isLoading = false,
  isSubmitting = false,
  searchValue,
  onSearchChange,
  meta,
  onPageChange,
  onConfirm,
  onCancel,
}: BankPickerPanelProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleConfirm = async () => {
    if (selectedIds.length === 0) return
    await onConfirm(selectedIds)
    setSelectedIds([])
  }

  return (
    <div className='min-w-0 space-y-4'>
      <div className='space-y-3'>
        <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
          <InputGroup className='flex-1'>
            <InputGroupAddon>
              <Search className='size-4' />
            </InputGroupAddon>
            <InputGroupInput
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
            />
            {searchValue && (
              <InputGroupAddon align='inline-end'>
                <InputGroupButton
                  size='icon-xs'
                  aria-label='Xoá tìm kiếm'
                  onClick={() => onSearchChange('')}
                >
                  <X className='size-3.5' />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          {filter}
        </div>

        <ScrollArea className='border-border h-[420px] w-full rounded-md border [&_[data-slot=scroll-area-viewport]>div]:!block'>
          <div className='space-y-1.5 p-2'>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className='h-11 w-full rounded-md' />
              ))
            ) : options.length === 0 ? (
              <EmptyState
                size='sm'
                icon={<Inbox className='size-4' />}
                title='Không có dữ liệu'
                description='Không tìm thấy dữ liệu phù hợp trong ngân hàng.'
              />
            ) : (
              options.map((option) => {
                const alreadyLinked = existingIds?.has(option.id) ?? false
                const checked = selectedIds.includes(option.id)
                return (
                  <label
                    key={option.id}
                    className='hover:bg-muted/50 flex cursor-pointer items-start gap-3 rounded-md border border-transparent p-2.5 transition-colors has-disabled:cursor-not-allowed has-disabled:opacity-60'
                  >
                    <Checkbox
                      checked={alreadyLinked || checked}
                      disabled={alreadyLinked || Boolean(option.disabledReason)}
                      onCheckedChange={() => toggleItem(option.id)}
                      className='mt-0.5'
                    />
                    <div className='min-w-0 flex-1'>
                      <p className='text-foreground text-sm'>{option.label}</p>
                      {option.meta && (
                        <div className='mt-1 flex flex-wrap items-center gap-1.5'>
                          {option.meta}
                        </div>
                      )}
                    </div>
                    {(alreadyLinked || option.disabledReason) && (
                      <Badge variant='secondary' className='shrink-0 text-xs'>
                        {alreadyLinked ? 'Đã có' : option.disabledReason}
                      </Badge>
                    )}
                  </label>
                )
              })
            )}
          </div>
        </ScrollArea>

        {meta && meta.totalPages > 1 && onPageChange && (
          <AppPagination meta={meta} onPageChange={onPageChange} />
        )}
      </div>

      <DialogFooter>
        <Button
          type='button'
          variant='outline'
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Huỷ
        </Button>
        <Button
          type='button'
          onClick={handleConfirm}
          disabled={selectedIds.length === 0 || isSubmitting}
        >
          {isSubmitting && <Loader2 className='size-4 animate-spin' />}
          Thêm ({selectedIds.length})
        </Button>
      </DialogFooter>
    </div>
  )
}

export function BankPickerDialog({
  open,
  onOpenChange,
  title,
  description,
  ...panelProps
}: BankPickerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <BankPickerPanel {...panelProps} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
