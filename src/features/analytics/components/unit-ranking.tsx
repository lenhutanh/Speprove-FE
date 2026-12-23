'use client'

import { Badge } from '@/components/ui/badge'
import { PART_KIND, type PartKind } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import type { ContentUnit } from '@/features/analytics/analytics.type'
import { usePermission } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { cn } from 'cn'
import { ChevronRight } from 'lucide-react'

const TOPIC_PAGE = {
  href: route.adminTopics,
  permission: [PERMISSION.TOPIC.VIEW, PERMISSION.QUESTION.LIST],
}
const CUE_CARD_PAGE = {
  href: route.adminQuestions,
  permission: [PERMISSION.QUESTION.VIEW, PERMISSION.QUESTION.LIST],
}

const ROW = 'flex items-center gap-3 px-2 py-2.5 text-sm'

export interface UnitDisplay {
  value?: string
  note?: string
  subtext?: string
  delta?: string | null
  badge?: string
}

interface UnitRankingProps {
  part: PartKind
  units: ContentUnit[]
  read: (unit: ContentUnit) => UnitDisplay
}

export function UnitRanking({ part, units, read }: UnitRankingProps) {
  const { can } = usePermission()
  const page = part === PART_KIND.ONE ? TOPIC_PAGE : CUE_CARD_PAGE
  const canOpen = can(page.permission)

  return (
    <ol className='divide-border divide-y'>
      {units.map((unit, index) => {
        const { value, note, subtext, delta, badge } = read(unit)
        const clickable = canOpen && Boolean(unit.name)
        const row = (
          <>
            <span className='text-muted-foreground w-4 shrink-0 self-start pt-0.5 tabular-nums'>
              {index + 1}
            </span>
            <span className='min-w-0 flex-1'>
              <span className='line-clamp-2 block font-medium'>
                {unit.name ?? 'Nội dung đã xóa'}
              </span>
              {subtext && (
                <span className='text-muted-foreground mt-0.5 block text-xs'>
                  {subtext}
                </span>
              )}
            </span>
            <span className='shrink-0 text-right'>
              {badge ? (
                <Badge variant='outline' className='text-muted-foreground'>
                  {badge}
                </Badge>
              ) : (
                <>
                  <span className='flex items-baseline justify-end gap-1.5 tabular-nums'>
                    {delta && (
                      <span
                        className={cn(
                          'text-xs font-medium',
                          delta.startsWith('-')
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400',
                        )}
                      >
                        {delta}
                      </span>
                    )}
                    <span className='font-semibold'>{value}</span>
                  </span>
                  {note && (
                    <span className='text-muted-foreground block text-xs'>
                      {note}
                    </span>
                  )}
                </>
              )}
            </span>
            {clickable && (
              <ChevronRight className='text-muted-foreground size-4 shrink-0' />
            )}
          </>
        )
        return (
          <li key={unit.id}>
            {clickable ? (
              <Link
                href={`${page.href}/${unit.id}`}
                className={cn(ROW, 'hover:bg-accent/50 transition-colors')}
              >
                {row}
              </Link>
            ) : (
              <div className={ROW}>{row}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
