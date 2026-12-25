'use client'

import { Button } from '@/components/ui/button'
import { useSwapTaskMutation } from '@/features/learning-path/learning-path.query'
import { isApiError } from '@/lib/api-error'
import { toast } from 'sonner'

const CONFLICT = 409

/** Asks for another question of the same theme. Free, as often as the learner wants. */
export default function SwapButton({ taskId }: { taskId: string }) {
  const { mutate, isPending } = useSwapTaskMutation()

  const swap = () =>
    mutate(taskId, {
      onError: (error) =>
        toast.error(
          isApiError(error) && error.status === CONFLICT
            ? 'Không còn câu khác cùng chủ đề để đổi, hoặc bạn đã trả lời câu này rồi.'
            : 'Chưa đổi được câu này, bạn thử lại sau một lát nhé.',
        ),
    })

  return (
    <Button
      variant='link'
      size='touch'
      className='px-0 text-sm'
      disabled={isPending}
      onClick={swap}
    >
      Đổi câu khác
    </Button>
  )
}
