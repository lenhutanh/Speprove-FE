import SearchInput from '@/components/shared/search-input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import type { Part2Category } from '@/constants'
import { cn } from 'cn'
import { CategorySelect, PartTabs } from './question-filters'

interface SetFiltersProps {
  isCueCard: boolean
  category?: Part2Category
  /** Undefined hides the choice: a guest has no practice history */
  onlyNew?: boolean
  onChange: (params: Record<string, string | null>) => void
  className?: string
}

export function SetFilters({
  isCueCard,
  category,
  onlyNew,
  onChange,
  className,
}: SetFiltersProps) {
  return (
    <div
      className={cn('flex flex-wrap items-center gap-3 sm:gap-4', className)}
    >
      <PartTabs
        isCueCard={isCueCard}
        onChange={(part) =>
          onChange({ part, search: null, category: null, unit: null })
        }
        className='sm:w-75'
      />
      <SearchInput
        placeholder={isCueCard ? 'Tìm cue card' : 'Tìm chủ đề'}
        debounce={250}
        className='[&_[data-slot=input]]:bg-card min-w-40 flex-1 sm:max-w-90 [&_[data-slot=input]]:h-12 [&_[data-slot=input]]:rounded-xl [&_[data-slot=input]]:text-base'
      />
      {isCueCard && (
        <CategorySelect
          value={category}
          onChange={(value) => onChange({ category: value ?? null })}
        />
      )}
      {onlyNew !== undefined && (
        <Label className='min-h-11 cursor-pointer gap-2.5 text-base font-medium'>
          <Checkbox
            checked={onlyNew}
            onCheckedChange={(checked) =>
              onChange({ unpracticed: checked === true ? '1' : null })
            }
            className='size-5.5'
          />
          Chỉ hiện câu chưa luyện
        </Label>
      )}
    </div>
  )
}
