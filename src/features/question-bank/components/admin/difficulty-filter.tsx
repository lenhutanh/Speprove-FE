import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { ContentDifficulty } from '@/constants'
import { CONTENT_DIFFICULTY_OPTIONS } from '../../question-bank.constants'
import { ALL_FILTER } from '../../question-bank.util'

interface DifficultyFilterProps {
  value?: ContentDifficulty
  onChange: (value: string) => void
}

export function DifficultyFilter({ value, onChange }: DifficultyFilterProps) {
  return (
    <Select value={value ?? ALL_FILTER} onValueChange={onChange}>
      <SelectTrigger className='w-40' aria-label='Độ khó'>
        <SelectValue placeholder='Độ khó' />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_FILTER}>Tất cả độ khó</SelectItem>
        {CONTENT_DIFFICULTY_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
