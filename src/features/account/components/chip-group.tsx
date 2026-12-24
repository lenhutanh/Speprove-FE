import { CHOSEN_TILE_CLASS, TILE_CLASS } from '@/components/shared/tile'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from 'cn'

interface ChipGroupProps<T extends string> {
  label: string
  options: Record<T, string>
  value: T[]
  onChange: (value: T[]) => void
  /** With one, choosing another chip replaces the first */
  max: number
}

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  max,
}: ChipGroupProps<T>) {
  const choose = (next: string[]) => {
    if (max === 1) onChange(next.slice(-1) as T[])
    else if (next.length <= max) onChange(next as T[])
  }

  return (
    <div className='flex flex-col gap-2'>
      <span aria-hidden className='text-[15px] font-semibold'>
        {label}
      </span>
      <ToggleGroup
        type='multiple'
        spacing={2}
        aria-label={label}
        value={value}
        onValueChange={choose}
        className='flex-wrap'
      >
        {(Object.entries(options) as [T, string][]).map(([key, name]) => (
          <ToggleGroupItem
            key={key}
            value={key}
            className={cn(
              TILE_CLASS,
              CHOSEN_TILE_CLASS,
              'h-11 rounded-full px-4 text-[15px] font-semibold',
            )}
          >
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
