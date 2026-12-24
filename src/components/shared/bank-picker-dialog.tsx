'use client'

import { EmptyState } from '@/components/shared/empty-state'
import {
  FormDialog,
  FormNote,
  FormSubmit,
} from '@/components/shared/form-dialog'
import { TablePager } from '@/components/shared/pagination'
import { Checkbox } from '@/components/ui/checkbox'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import type { PaginationMeta } from '@/types/api.type'
import { Inbox, Search, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'

export interface BankPickerOption {
  id: string
  label: string
  /** A short line under the label */
  meta?: string
  /** Why this one cannot be picked, in place of `meta` */
  disabledReason?: string
}

interface BankPickerPanelProps {
  searchPlaceholder: string
  filter?: ReactNode
  options: BankPickerOption[]
  existingIds?: Set<string>
  /** Under an option that is already there, such as "Đã có trong bộ đề" */
  existingLabel: string
  isLoading?: boolean
  isSubmitting?: boolean
  searchValue: string
  onSearchChange: (value: string) => void
  meta?: PaginationMeta
  onPageChange?: (page: number) => void
  note?: string
  /** The button, by how many are picked */
  submitLabel: (count: number) => string
  onConfirm: (selectedIds: string[]) => Promise<void>
}

interface BankPickerDialogProps extends BankPickerPanelProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
}

export function BankPickerPanel({
  searchPlaceholder,
  filter,
  options,
  existingIds,
  existingLabel,
  isLoading = false,
  isSubmitting = false,
  searchValue,
  onSearchChange,
  meta,
  onPageChange,
  note,
  submitLabel,
  onConfirm,
}: BankPickerPanelProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleConfirm = async () => {
    await onConfirm(selectedIds)
    setSelectedIds([])
  }

  return (
    <div className='min-w-0 space-y-4'>
      <div className='space-y-2.5'>
        {filter}
        <InputGroup className='bg-card h-11 rounded-xl'>
          <InputGroupAddon>
            <Search className='size-4.5' />
          </InputGroupAddon>
          <InputGroupInput
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className='text-base'
          />
          {searchValue && (
            <InputGroupAddon align='inline-end'>
              <InputGroupButton
                size='icon-xs'
                aria-label='Xóa tìm kiếm'
                onClick={() => onSearchChange('')}
              >
                <X className='size-3.5' />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>

      <div className='divide-border max-h-[42dvh] divide-y overflow-y-auto'>
        {isLoading ? (
          Array.from({ length: 5 }, (_, index) => (
            <div key={index} className='py-2.5'>
              <Skeleton className='h-10 w-full rounded-xl' />
            </div>
          ))
        ) : options.length === 0 ? (
          <EmptyState
            size='sm'
            icon={<Inbox />}
            title='Không tìm thấy mục nào trong kho'
          />
        ) : (
          options.map((option) => {
            const isExisting = existingIds?.has(option.id) ?? false
            const isDisabled = isExisting || Boolean(option.disabledReason)
            const hint = isExisting
              ? existingLabel
              : (option.disabledReason ?? option.meta)
            return (
              <label
                key={option.id}
                className='flex min-h-13 cursor-pointer items-center gap-3 px-1 py-2 has-disabled:cursor-not-allowed'
              >
                <Checkbox
                  checked={isExisting || selectedIds.includes(option.id)}
                  disabled={isDisabled}
                  onCheckedChange={() => toggleItem(option.id)}
                  className='size-5'
                />
                <span
                  className={
                    isDisabled
                      ? 'text-muted-foreground min-w-0 flex-1'
                      : 'min-w-0 flex-1'
                  }
                >
                  <span className='block text-[15px] leading-5.5'>
                    {option.label}
                  </span>
                  {hint && (
                    <span className='text-muted-foreground block text-[13px] leading-4.5'>
                      {hint}
                    </span>
                  )}
                </span>
              </label>
            )
          })
        )}
      </div>

      <TablePager meta={meta} onPageChange={onPageChange} />
      {note && <FormNote>{note}</FormNote>}

      <FormSubmit
        type='button'
        onClick={handleConfirm}
        isLoading={isSubmitting}
        disabled={selectedIds.length === 0}
      >
        {submitLabel(selectedIds.length)}
      </FormSubmit>
    </div>
  )
}

export function BankPickerDialog({
  open,
  onOpenChange,
  title,
  ...panelProps
}: BankPickerDialogProps) {
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={title}>
      <BankPickerPanel {...panelProps} />
    </FormDialog>
  )
}
