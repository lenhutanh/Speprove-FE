'use client'

import {
  STAGE_ORDER,
  STAGE_STATUS,
} from '@/features/practice/attempt.constants'
import type { StageView } from '@/features/practice/attempt.type'
import { cn } from 'cn'
import { Check } from 'lucide-react'
import { useTranslations } from 'next-intl'

/** The three steps of scoring; the first one runs until the server says otherwise. */
export function StageSteps({ stages = [] }: { stages?: StageView[] }) {
  const t = useTranslations('practice.stage')
  const isOver = (name: string) =>
    stages.some(
      (stage) =>
        stage.name === name &&
        (stage.status === STAGE_STATUS.DONE ||
          stage.status === STAGE_STATUS.SKIPPED),
    )
  const running = STAGE_ORDER.find((name) => !isOver(name))

  return (
    <ol className='flex flex-col gap-2.5 text-left'>
      {STAGE_ORDER.map((name, index) => {
        const isRunning = name === running
        return (
          <li
            key={name}
            aria-current={isRunning ? 'step' : undefined}
            className={cn(
              'flex items-center gap-3',
              isRunning ? 'font-semibold' : 'text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold',
                isOver(name)
                  ? 'bg-primary text-primary-foreground'
                  : isRunning
                    ? 'bg-sun text-sun-foreground motion-safe:animate-pulse'
                    : 'bg-muted',
              )}
            >
              {isOver(name) ? (
                <Check className='size-4' strokeWidth={3} aria-label='Xong' />
              ) : (
                index + 1
              )}
            </span>
            {t(name)}
          </li>
        )
      })}
    </ol>
  )
}
