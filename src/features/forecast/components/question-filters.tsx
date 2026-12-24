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

interface PartTabsProps {
  isCueCard: boolean
  onChange: (part: string) => void
  className?: string
}

/** The two halves of a question set. */
export function PartTabs({ isCueCard, onChange, className }: PartTabsProps) {
  return (
    <Tabs
      value={isCueCard ? PART_GROUP.PART2 : PART_GROUP.PART1}
      onValueChange={onChange}
      className={cn('w-full', className)}
    >
      <TabsList variant='segmented' aria-label='Phần thi'>
        <TabsTrigger value={PART_GROUP.PART1}>Part 1</TabsTrigger>
        <TabsTrigger value={PART_GROUP.PART2}>Part 2 và 3</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

interface CategorySelectProps {
  value?: Part2Category
  onChange: (value?: Part2Category) => void
  className?: string
}

export function CategorySelect({
  value,
  onChange,
  className,
}: CategorySelectProps) {
  return (
    <Select
      value={value ?? ALL_CATEGORIES}
      onValueChange={(next) =>
        onChange(next === ALL_CATEGORIES ? undefined : (next as Part2Category))
      }
    >
      <SelectTrigger
        aria-label='Loại cue card'
        className={cn(
          'bg-card min-h-12 min-w-36 rounded-xl text-base',
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_CATEGORIES}>Mọi loại</SelectItem>
        {Object.entries(CUE_CARD_CATEGORY_LABELS).map(([key, label]) => (
          <SelectItem key={key} value={key}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
