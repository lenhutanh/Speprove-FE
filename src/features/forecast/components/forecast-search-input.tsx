'use client'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Search, X } from 'lucide-react'

interface ForecastSearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  className?: string
}

export function ForecastSearchInput({
  value,
  onChange,
  placeholder,
  className,
}: ForecastSearchInputProps) {
  return (
    <InputGroup className={className}>
      <InputGroupAddon>
        <Search className='size-4' />
      </InputGroupAddon>
      <InputGroupInput
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <InputGroupAddon align='inline-end'>
          <InputGroupButton
            size='icon-xs'
            aria-label='Xoá tìm kiếm'
            onClick={() => onChange('')}
          >
            <X className='size-3.5' />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
