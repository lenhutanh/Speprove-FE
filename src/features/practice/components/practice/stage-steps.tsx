'use client'

import {
  STAGE_ORDER,
  STAGE_STATUS,
} from '@/features/practice/attempt.constants'
import { StageView } from '@/features/practice/attempt.type'
import { cn } from 'cn'
import { Check, Circle, Loader2, X } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface StageStepsProps {
  stages?: StageView[]
}

function StageIcon({ status }: { status?: string }) {
  switch (status) {
    case STAGE_STATUS.RUNNING:
      return <Loader2 className='size-3.5 animate-spin text-indigo-500' />
    case STAGE_STATUS.DONE:
    case STAGE_STATUS.SKIPPED:
      return <Check className='size-3.5 text-emerald-600' />
    case STAGE_STATUS.FAILED:
      return <X className='text-destructive size-3.5' />
    default:
      return <Circle className='text-muted-foreground/60 size-3.5' />
  }
}

export function StageSteps({ stages }: StageStepsProps) {
  const t = useTranslations('practice.stage')
  const byName = new Map((stages ?? []).map((s) => [s.name, s.status]))

  return (
    <ul className='space-y-1'>
      {STAGE_ORDER.map((name) => {
        const status = byName.get(name)

        return (
          <li
            key={name}
            className={cn(
              'flex items-center gap-2 text-xs',
              status === STAGE_STATUS.RUNNING
                ? 'text-foreground font-medium'
                : 'text-muted-foreground',
            )}
          >
            <StageIcon status={status} />
            <span>{t(name)}</span>
          </li>
        )
      })}
    </ul>
  )
}
