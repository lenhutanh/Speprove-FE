import SearchInput from '@/components/shared/search-input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PART_GROUP, type Part2Category } from '@/constants'
import { CUE_CARD_CATEGORY_LABELS } from '@/features/forecast/forecast.constants'
import { cn } from 'cn'

const ALL_CATEGORIES = 'ALL'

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
      <Tabs
        value={isCueCard ? PART_GROUP.PART2 : PART_GROUP.PART1}
        onValueChange={(part) =>
          onChange({ part, search: null, category: null, unit: null })
        }
        className='w-full sm:w-75'
      >
        <TabsList variant='segmented' aria-label='Phần thi'>
          <TabsTrigger value={PART_GROUP.PART1}>Part 1</TabsTrigger>
          <TabsTrigger value={PART_GROUP.PART2}>Part 2 và 3</TabsTrigger>
        </TabsList>
      </Tabs>
      <SearchInput
        placeholder={isCueCard ? 'Tìm cue card' : 'Tìm chủ đề'}
        debounce={250}
        className='[&_[data-slot=input]]:bg-card min-w-40 flex-1 sm:max-w-90 [&_[data-slot=input]]:h-12 [&_[data-slot=input]]:rounded-xl [&_[data-slot=input]]:text-base'
      />
      {isCueCard && (
        <Select
          value={category ?? ALL_CATEGORIES}
          onValueChange={(value) =>
            onChange({ category: value === ALL_CATEGORIES ? null : value })
          }
        >
          <SelectTrigger
            aria-label='Loại cue card'
            className='bg-card min-h-12 min-w-36 rounded-xl text-base'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>Mọi loại</SelectItem>
            {Object.entries(CUE_CARD_CATEGORY_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
