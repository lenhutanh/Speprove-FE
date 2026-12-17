'use client'

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { Command as CommandPrimitive } from 'cmdk'
import { cn } from 'cn'
import { Check, Loader2, X } from 'lucide-react'
import { useState } from 'react'

export interface SearchSelectOption {
  id: string
  label: string
}

interface SearchSelectProps {
  id: string
  value?: string
  selectedLabel?: string
  options: SearchSelectOption[]
  search: string
  onSearchChange: (value: string) => void
  onSelect: (option: SearchSelectOption) => void
  onClear?: () => void
  clearLabel?: string
  isLoading?: boolean
  label?: string
  required?: boolean
  placeholder: string
  emptyText: string
  disabled?: boolean
  error?: string
  className?: string
}

export function SearchSelect({
  id,
  value,
  selectedLabel,
  options,
  search,
  onSearchChange,
  onSelect,
  onClear,
  clearLabel = 'Bỏ chọn',
  isLoading = false,
  label,
  required,
  placeholder,
  emptyText,
  disabled,
  error,
  className,
}: SearchSelectProps) {
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  const canClear = Boolean(onClear && value && !disabled)
  const shownLabel =
    selectedLabel ?? options.find((option) => option.id === value)?.label

  const stopTyping = () => {
    setTyping(false)
    onSearchChange('')
  }

  return (
    <Field data-invalid={Boolean(error)} className={className}>
      {label && (
        <FieldLabel htmlFor={id}>
          {label}
          {required && <span className='text-destructive ml-0.5'>*</span>}
        </FieldLabel>
      )}

      <Command
        label={label ?? placeholder}
        shouldFilter={false}
        className='overflow-visible bg-transparent'
      >
        <Popover open={open && !disabled}>
          <PopoverAnchor asChild>
            <div className='relative'>
              <CommandPrimitive.Input
                id={id}
                value={typing ? search : (shownLabel ?? '')}
                onValueChange={(next) => {
                  setTyping(true)
                  setOpen(true)
                  onSearchChange(next)
                }}
                onFocus={() => setOpen(true)}
                onBlur={() => {
                  setOpen(false)
                  stopTyping()
                }}
                placeholder={placeholder}
                disabled={disabled}
                aria-invalid={Boolean(error)}
                className={cn(
                  'border-input placeholder:text-muted-foreground dark:bg-input/30 h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none md:text-sm',
                  'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
                  'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
                  'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
                  canClear && 'pr-8',
                )}
              />
              {canClear && (
                <button
                  type='button'
                  aria-label={clearLabel}
                  className='hover:bg-muted absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-0.5'
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={onClear}
                >
                  <X className='size-3.5' />
                </button>
              )}
            </div>
          </PopoverAnchor>
          <PopoverContent
            className='w-(--radix-popover-trigger-width) p-0'
            align='start'
            onOpenAutoFocus={(event) => event.preventDefault()}
            onMouseDown={(event) => event.preventDefault()}
          >
            <CommandList>
              {isLoading ? (
                <div className='text-muted-foreground flex items-center justify-center gap-2 py-6 text-sm'>
                  <Loader2 className='size-4 animate-spin' />
                  Đang tải...
                </div>
              ) : (
                <>
                  <CommandEmpty>{emptyText}</CommandEmpty>
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem
                        key={option.id}
                        value={option.id}
                        onSelect={() => {
                          onSelect(option)
                          setOpen(false)
                          stopTyping()
                        }}
                      >
                        <span className='flex-1 truncate'>{option.label}</span>
                        {option.id === value && (
                          <Check className='text-muted-foreground size-4' />
                        )}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </PopoverContent>
        </Popover>
      </Command>

      {error && <FieldError>{error}</FieldError>}
    </Field>
  )
}
