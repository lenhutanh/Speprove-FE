'use client'

import SearchInput from '@/components/shared/search-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useQueryParams } from '@/hooks'
import { cn } from 'cn'
import type { ReactNode } from 'react'

const ALL = 'ALL'

interface FilterBarProps {
  searchPlaceholder?: string
  /** The selects of this list, each as wide as the search field */
  children?: ReactNode
}

export function FilterBar({ searchPlaceholder, children }: FilterBarProps) {
  return (
    <div className='grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]'>
      {searchPlaceholder && (
        <SearchInput
          placeholder={searchPlaceholder}
          className='[&_[data-slot=input]]:bg-card [&_[data-slot=input]]:h-11 [&_[data-slot=input]]:rounded-xl [&_[data-slot=input]]:text-base'
        />
      )}
      {children}
    </div>
  )
}

interface Option {
  value: string
  label: string
}

interface ChoiceSelectProps {
  label: string
  options: readonly Option[]
  value?: string
  onChange: (value: string) => void
  className?: string
}

/** A select that always has one choice, such as a period or an order. */
export function ChoiceSelect({
  label,
  options,
  value,
  onChange,
  className,
}: ChoiceSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={label}
        size='touch'
        className={cn('bg-card w-full data-[size=touch]:h-11', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

interface OptionSelectProps {
  label: string
  /** The choice that filters nothing, such as "Mọi trạng thái" */
  allLabel: string
  options: readonly Option[]
  value?: string
  onChange: (value?: string) => void
}

/** A filter with a choice for "all", for a list that is not in the address. */
export function OptionSelect({
  label,
  allLabel,
  options,
  value,
  onChange,
}: OptionSelectProps) {
  const isKnown = options.some((option) => option.value === value)

  return (
    <ChoiceSelect
      label={label}
      options={[{ value: ALL, label: allLabel }, ...options]}
      value={isKnown ? value : ALL}
      onChange={(next) => onChange(next === ALL ? undefined : next)}
    />
  )
}

interface FilterSelectProps extends Omit<
  OptionSelectProps,
  'value' | 'onChange'
> {
  /** The name of the filter in the address */
  param: string
}

/** One filter of a list, kept in the address so a link opens the same list. */
export function FilterSelect({ param, ...props }: FilterSelectProps) {
  const { paramsObj, setQueryParams } = useQueryParams()

  return (
    <OptionSelect
      {...props}
      value={paramsObj[param]}
      onChange={(next) =>
        setQueryParams({ [param]: next ?? null }, { replace: true })
      }
    />
  )
}
