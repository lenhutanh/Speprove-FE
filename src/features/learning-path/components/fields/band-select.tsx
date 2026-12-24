'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { bandRange } from '@/features/learning-path/learning-path.util'
import { cn } from 'cn'

interface BandSelectProps {
  id: string
  value: number | null
  onChange: (band: number) => void
  min: number
  max: number
  className?: string
}

export default function BandSelect({
  id,
  value,
  onChange,
  min,
  max,
  className,
}: BandSelectProps) {
  return (
    <Select
      value={value === null ? '' : String(value)}
      onValueChange={(next) => onChange(Number(next))}
    >
      <SelectTrigger
        id={id}
        className={cn(
          'rounded-xl px-3.5 text-base font-semibold data-[size=default]:h-11',
          className,
        )}
      >
        <SelectValue placeholder='Chưa biết' />
      </SelectTrigger>
      <SelectContent>
        {bandRange(min, max).map((band) => (
          <SelectItem key={band} value={String(band)}>
            {band.toFixed(1)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
