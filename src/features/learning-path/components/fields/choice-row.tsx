import { RadioGroupItem } from '@/components/ui/radio-group'
import { cn } from 'cn'
import type { ReactNode } from 'react'
import { TILE_CLASS } from './tile'

interface ChoiceRowProps {
  value: string
  title: string
  description?: ReactNode
  aside?: ReactNode
}

/** One answer of a `RadioGroup`, the whole row can be pressed. */
export default function ChoiceRow({
  value,
  title,
  description,
  aside,
}: ChoiceRowProps) {
  return (
    <label
      className={cn(
        TILE_CLASS,
        'has-data-[state=checked]:border-primary has-data-[state=checked]:bg-mint flex min-h-17 cursor-pointer items-center gap-3.5 px-4.5 py-3.5 has-data-[state=checked]:shadow-[inset_0_0_0_1px_var(--primary-ink)]',
      )}
    >
      <RadioGroupItem value={value} className='size-5' />
      <span className='flex-1'>
        <span className='block font-semibold'>{title}</span>
        {description && (
          <span className='text-muted-foreground block text-sm'>
            {description}
          </span>
        )}
      </span>
      {aside && (
        <span className='text-muted-foreground text-right text-sm'>
          {aside}
        </span>
      )}
    </label>
  )
}
