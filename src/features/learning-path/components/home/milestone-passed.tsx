'use client'

import { Credit } from '@/components/shared/credit'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { CRITERION_NAMES } from '@/features/learning-path/learning-path.constants'
import type { PassedMilestone } from '@/features/learning-path/learning-path.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { SummitScenery } from './scenery'

function describeWay({
  from,
  to,
  weeks,
  sessions,
  criterion,
}: PassedMilestone) {
  const way = `Từ ${from.toFixed(1)} lên ${to.toFixed(1)} sau ${weeks} tuần và ${sessions} buổi luyện.`
  if (!criterion) return way
  const name = CRITERION_NAMES[criterion]
  return `${way} ${name.charAt(0).toUpperCase()}${name.slice(1)} tăng nhiều nhất.`
}

interface MilestonePassedProps {
  passed: PassedMilestone
  /** 0 when this band was already rewarded */
  points: number
  name: string
  /** Null when the target is reached */
  nextBand: number | null
  onClose: () => void
  onNewGoal: () => void
}

/** Fills the screen once when a milestone test is passed. */
export default function MilestonePassed({
  passed,
  points,
  name,
  nextBand,
  onClose,
  onNewGoal,
}: MilestonePassedProps) {
  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        showCloseButton={false}
        className='bg-mint inset-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto rounded-none border-0 p-0 sm:max-w-none'
      >
        <div className='mx-auto flex max-w-2xl flex-col items-center gap-3 px-4 pt-12 text-center'>
          <DialogTitle className='text-3xl leading-tight font-bold tracking-tight text-balance sm:text-[42px]'>
            Chạm mốc {passed.to.toFixed(1)} rồi, {name} ơi!
          </DialogTitle>
          <DialogDescription className='text-leaf max-w-[52ch] text-[17px] leading-relaxed'>
            {describeWay(passed)}
          </DialogDescription>
          {points > 0 && (
            <span className='bg-coin text-coin-ink rounded-xl px-5 py-2.5 text-lg font-bold'>
              <Credit amount={points} signed />
            </span>
          )}
        </div>
        <SummitScenery className='min-h-60 flex-1' />
        <div className='bg-hill-2 px-4 pb-10'>
          <div className='mx-auto flex max-w-130 flex-wrap gap-3'>
            {nextBand === null ? (
              <Button
                size='xl'
                className='flex-[2_1_16rem]'
                onClick={onNewGoal}
              >
                Đặt mục tiêu cao hơn
              </Button>
            ) : (
              <Button size='xl' className='flex-[2_1_16rem]' onClick={onClose}>
                Đi tiếp tới {nextBand.toFixed(1)}
              </Button>
            )}
            <Button
              asChild
              variant='outline'
              size='xl'
              className='flex-[1_1_10rem]'
            >
              <Link href={route.progress} onClick={onClose}>
                Xem tiến bộ
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
