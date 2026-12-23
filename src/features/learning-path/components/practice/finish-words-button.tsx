'use client'

import { Button } from '@/components/ui/button'
import { TASK_TYPE } from '@/features/learning-path/learning-path.constants'
import { useCompleteTaskMutation } from '@/features/learning-path/learning-path.query'
import { usePathTask } from '@/features/learning-path/use-path-task'
import { Check } from 'lucide-react'
import { toast } from 'sonner'

/** Under the words of a question, only while they are the task of the learning path. */
export default function FinishWordsButton() {
  const { task } = usePathTask()
  const completeTask = useCompleteTaskMutation()
  if (task?.type !== TASK_TYPE.VOCAB) return null

  return (
    <div className='border-t p-3'>
      <Button
        size='xl'
        className='w-full'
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
    </div>
  )
}
