import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { REMINDER_HOURS } from '@/features/learning-path/learning-path.constants'
import {
  useLearningPathQuery,
  useSaveReminderMutation,
} from '@/features/learning-path/learning-path.query'
import type { ReminderSetting } from '@/features/learning-path/learning-path.type'
import { toast } from 'sonner'

/** Shown to people who have a path: only they are reminded. */
export default function PathReminderSetting({
  isPushOn,
}: {
  isPushOn: boolean
}) {
  const { data } = useLearningPathQuery()
  const { mutate, variables, isPending } = useSaveReminderMutation()
  const saved = data?.data.reminder

  if (!saved) return null

  const { isOn, hour } = isPending ? variables : saved
  const save = (change: Partial<ReminderSetting>) =>
    mutate(
      { isOn, hour, ...change },
      {
        onError: () =>
          toast.error('Chưa lưu được giờ nhắc, bạn thử lại sau một lát nhé.'),
      },
    )

  return (
    <div className='border-t pt-4'>
      <div className='flex flex-wrap items-center justify-between gap-x-4'>
        <label className='flex min-h-11 items-center gap-3'>
          <Checkbox
            checked={isOn}
            disabled={isPending}
            onCheckedChange={(checked) => save({ isOn: checked === true })}
            className='size-5.5'
          />
          Nhắc mình học theo lộ trình
        </label>
        {isOn && (
          <Select
            value={String(hour)}
            disabled={isPending}
            onValueChange={(value) => save({ hour: Number(value) })}
          >
            <SelectTrigger aria-label='Giờ nhắc' className='h-11! w-28'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REMINDER_HOURS.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}:00
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {isOn && (
        <p className='text-muted-foreground text-[15px]'>
          Nhiều nhất một lần mỗi ngày, và không nhắc vào ngày bạn đã luyện.
          {!isPushOn &&
            ' Bạn chưa bật thông báo của trình duyệt, nên lời nhắc chỉ hiện ở chuông.'}
        </p>
      )}
    </div>
  )
}
