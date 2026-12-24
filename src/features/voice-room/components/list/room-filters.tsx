import SearchInput from '@/components/shared/search-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  LEVEL_LABELS,
  LEVEL_OPTIONS,
  TOPIC_OPTIONS,
  VOICE_ROOM_LEVEL,
} from '../../voice-room.constants'

const ALL = 'ALL'

interface RoomFiltersProps {
  topicType?: string
  level?: string
  onChange: (params: {
    topicType?: string | null
    level?: string | null
  }) => void
}

export function RoomFilters({ topicType, level, onChange }: RoomFiltersProps) {
  return (
    <div className='flex flex-wrap gap-3'>
      <SearchInput
        placeholder='Tìm phòng'
        debounce={250}
        className='[&_[data-slot=input]]:bg-card min-w-55 flex-1 sm:max-w-90 [&_[data-slot=input]]:h-12 [&_[data-slot=input]]:rounded-xl [&_[data-slot=input]]:text-base'
      />
      <div className='grid grow grid-cols-2 gap-3 sm:max-w-100'>
        <FilterSelect
          label='Chủ đề'
          value={topicType}
          options={[{ value: ALL, label: 'Mọi chủ đề' }, ...TOPIC_OPTIONS]}
          onChange={(value) => onChange({ topicType: value })}
        />
        <FilterSelect
          label='Trình độ'
          value={level}
          options={[
            { value: ALL, label: LEVEL_LABELS.ALL },
            ...LEVEL_OPTIONS.filter(
              ({ value }) => value !== VOICE_ROOM_LEVEL.ALL,
            ),
          ]}
          onChange={(value) => onChange({ level: value })}
        />
      </div>
    </div>
  )
}

interface FilterSelectProps {
  label: string
  value?: string
  options: { value: string; label: string }[]
  onChange: (value: string | null) => void
}

function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) => onChange(next === ALL ? null : next)}
    >
      <SelectTrigger aria-label={label} size='touch' className='bg-card w-full'>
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
