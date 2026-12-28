'use client'

import { CHOSEN_TILE_CLASS, TILE_CLASS } from '@/components/shared/tile'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import BandSelect from '@/features/learning-path/components/fields/band-select'
import DayPicker from '@/features/learning-path/components/fields/day-picker'
import ExamDatePicker from '@/features/learning-path/components/fields/exam-date-picker'
import ScheduleNotes from '@/features/learning-path/components/fields/schedule-notes'
import {
  BAND_STEP,
  PACE,
  PACE_LABELS,
  SPEAKING_BAND,
  STUDY_DAYS_MIN,
  TARGET_BAND,
  type Pace,
} from '@/features/learning-path/learning-path.constants'
import {
  usePaceOptionsQuery,
  useSaveGoalMutation,
} from '@/features/learning-path/learning-path.query'
import type {
  GoalDraft,
  PathGoal,
  PathLevel,
} from '@/features/learning-path/learning-path.type'
import { comingExam } from '@/features/learning-path/learning-path.util'
import { cn } from 'cn'
import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'

interface GoalFormProps {
  goal: PathGoal
  level: PathLevel | null
  /** Values that were suggested on the page, to be checked and saved here */
  offer?: Partial<GoalDraft>
  onClose: () => void
}

function GoalField({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor?: string
  children: ReactNode
}) {
  return (
    <div className='grid gap-2'>
      <Label htmlFor={htmlFor} className='text-[15px] font-semibold'>
        {label}
      </Label>
      {children}
    </div>
  )
}

function GoalForm({ goal, level, offer, onClose }: GoalFormProps) {
  const levelBand = level?.overall ?? null
  // The highest band of a test: the learner cannot choose a lower one
  const measuredBand = level?.measured ?? null
  const [draft, setDraft] = useState<GoalDraft>({
    ...goal,
    speakingBand: levelBand,
    ...offer,
  })
  const change = (changes: Partial<GoalDraft>) =>
    setDraft((current) => ({ ...current, ...changes }))
  const { speakingBand, targetBand, examDate, studyDays, pace } = draft

  const saveGoal = useSaveGoalMutation()
  const { data } = usePaceOptionsQuery({
    from: speakingBand ?? undefined,
    target: targetBand,
    examDate: comingExam(examDate),
  })
  const options = data?.data ?? []
  const estimate = options.find((option) => option.pace === pace)?.byDays[
    studyDays.length
  ]
  const isReached = speakingBand !== null && speakingBand >= targetBand

  const save = () =>
    saveGoal.mutate(
      {
        targetBand,
        examDate,
        studyDays,
        pace,
        // The same band sent again would turn a measured level into an entered one
        speakingBand:
          speakingBand === null || speakingBand === levelBand
            ? undefined
            : speakingBand,
      },
      {
        onSuccess: () => {
          toast.success('Đã xếp lại lộ trình của bạn')
          onClose()
        },
        onError: () =>
          toast.error('Chưa lưu được thay đổi. Bạn thử lại giúp mình nhé.'),
      },
    )

  return (
    <>
      <div className='grid gap-4 sm:grid-cols-3'>
        <GoalField label='Band hiện tại' htmlFor='goal-band'>
          <BandSelect
            id='goal-band'
            value={speakingBand}
            onChange={(value) => change({ speakingBand: value })}
            min={measuredBand ?? SPEAKING_BAND.MIN}
            max={SPEAKING_BAND.MAX}
            className='w-full'
          />
          {measuredBand !== null && measuredBand > SPEAKING_BAND.MIN && (
            <p className='text-muted-foreground text-sm'>
              Thấp nhất {measuredBand.toFixed(1)}, là band bài kiểm tra đã đo.
            </p>
          )}
        </GoalField>
        <GoalField label='Band mục tiêu' htmlFor='goal-target'>
          <BandSelect
            id='goal-target'
            value={targetBand}
            onChange={(value) => change({ targetBand: value })}
            min={TARGET_BAND.MIN}
            max={TARGET_BAND.MAX}
            className='w-full'
          />
        </GoalField>
        <GoalField label='Ngày thi' htmlFor='goal-exam'>
          <ExamDatePicker
            id='goal-exam'
            value={examDate}
            onChange={(value) => change({ examDate: value })}
            className='w-full'
          />
        </GoalField>
      </div>
      <GoalField label={`Ngày học, ít nhất ${STUDY_DAYS_MIN} ngày`}>
        <DayPicker
          compact
          value={studyDays}
          onChange={(value) => change({ studyDays: value })}
        />
      </GoalField>
      <GoalField label='Mỗi buổi'>
        <ToggleGroup
          type='single'
          spacing={2}
          aria-label='Nhịp học'
          value={pace}
          onValueChange={(value) => value && change({ pace: value as Pace })}
          className='grid w-full grid-cols-3 gap-2'
        >
          {Object.values(PACE).map((value) => {
            const minutes = options.find((item) => item.pace === value)?.minutes
            return (
              <ToggleGroupItem
                key={value}
                value={value}
                className={cn(
                  TILE_CLASS,
                  CHOSEN_TILE_CLASS,
                  'h-16 w-full flex-col gap-0 px-1 text-[15px] font-semibold',
                )}
              >
                {PACE_LABELS[value]}
                {minutes && (
                  <span className='text-muted-foreground text-sm font-normal'>
                    {minutes} phút
                  </span>
                )}
              </ToggleGroupItem>
            )
          })}
        </ToggleGroup>
      </GoalField>
      <ScheduleNotes
        options={options}
        speakingBand={speakingBand}
        targetBand={targetBand}
        studyDays={studyDays}
        pace={pace}
        onChange={change}
      />
      <div
        role='status'
        className='bg-mint text-leaf space-y-1.5 rounded-xl px-5 py-4.5 text-[15px]'
      >
        {isReached ? (
          <>
            <strong className='text-foreground block text-lg'>
              Bạn đã ở mức mục tiêu này rồi
            </strong>
            <p>
              Chọn mục tiêu cao hơn để có mốc mới, hoặc giữ nguyên để luyện duy
              trì.
            </p>
          </>
        ) : (
          estimate && (
            <>
              {speakingBand !== null && estimate.totalWeeks !== null && (
                <>
                  <strong className='text-foreground block text-lg'>
                    Tới {targetBand.toFixed(1)} trong khoảng{' '}
                    {estimate.totalWeeks} tuần
                  </strong>
                  <p>
                    Mốc kế tiếp là {(speakingBand + BAND_STEP).toFixed(1)},
                    khoảng {estimate.weeks} tuần.
                  </p>
                </>
              )}
            </>
          )
        )}
        <p>
          Buổi đã học, điểm và credit giữ nguyên. Chỉ các buổi chưa bắt đầu của
          tuần này được xếp lại.
        </p>
      </div>
      <div className='flex flex-wrap gap-3'>
        <Button
          size='xl'
          className='flex-[2_1_13rem]'
          disabled={saveGoal.isPending}
          onClick={save}
        >
          Lưu thay đổi
        </Button>
        <DialogClose asChild>
          <Button size='xl' variant='outline' className='flex-[1_1_8rem]'>
            Hủy
          </Button>
        </DialogClose>
      </div>
    </>
  )
}

interface GoalDialogProps extends GoalFormProps {
  isOpen: boolean
}

export default function GoalDialog({
  isOpen,
  onClose,
  ...form
}: GoalDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='bg-card max-h-[calc(100svh-2rem)] gap-5.5 overflow-y-auto rounded-2xl sm:max-w-180 sm:p-8'>
        <DialogHeader className='gap-1 text-left'>
          <DialogTitle className='text-2xl font-bold tracking-tight'>
            Điều chỉnh lộ trình
          </DialogTitle>
          <DialogDescription className='text-[15px]'>
            Đổi lúc nào cũng được. Lộ trình tính tiếp từ band hiện tại của bạn.
          </DialogDescription>
        </DialogHeader>
        <GoalForm {...form} onClose={onClose} />
      </DialogContent>
    </Dialog>
  )
}
