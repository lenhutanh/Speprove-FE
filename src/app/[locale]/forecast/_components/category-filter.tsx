'use client'

import { Button } from '@/components/ui/button'
import { PART2_CATEGORY_OPTIONS } from '@/constants'
import { useQueryParams } from '@/hooks'
import { useTranslations } from 'next-intl'

interface CategoryFilterProps {
  value?: string
}

export default function CategoryFilter({ value }: CategoryFilterProps) {
  const t = useTranslations('forecast')
  const { setQueryParams } = useQueryParams()
  const options = [
    { label: t('all_categories'), value: undefined },
    ...Object.values(PART2_CATEGORY_OPTIONS),
  ]

  return (
    <div className='-mx-1 flex gap-2 overflow-x-auto px-1 pb-1'>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Button
            key={option.label}
            size='sm'
            variant={selected ? 'default' : 'outline'}
            aria-pressed={selected}
            className='shrink-0'
            onClick={() => setQueryParams({ category: option.value })}
          >
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}
