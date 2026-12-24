'use client'

import { Button } from '@/components/ui/button'
import { useCompleteTaskMutation } from '@/features/learning-path/learning-path.query'
import { usePathTask } from '@/features/learning-path/use-path-task'
import { Check } from 'lucide-react'
import { toast } from 'sonner'

/** Ends a vocabulary task of the learning path. */
export default function FinishWordsButton() {
  const { task } = usePathTask()
  const completeTask = useCompleteTaskMutation()
  if (!task) return null

  return (
    <Button
      size='xl'
      className='w-full max-w-sm'
      disabled={task.done || completeTask.isPending}
      onClick={() =>
        completeTask.mutate(task.id, {
          onError: () =>
            toast.error('Chưa lưu được, bạn thử lại sau một lát nhé.'),
        })
      }
    >
      {task.done && <Check />}
      {task.done ? 'Đã ôn xong' : 'Mình đã ôn xong'}
    </Button>
  )
}
