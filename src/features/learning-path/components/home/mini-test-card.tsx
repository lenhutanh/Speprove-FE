'use client'

import { Button } from '@/components/ui/button'
import { useFinishSessionMutation } from '@/features/learning-path/learning-path.query'
import type { PathSession } from '@/features/learning-path/learning-path.type'
import { toast } from 'sonner'
import SessionFrame from './session-frame'

interface MiniTestCardProps {
  title: string
  session: PathSession
}

/** The last session of a stage. */
export default function MiniTestCard({ title, session }: MiniTestCardProps) {
  const finish = useFinishSessionMutation()
  const { id } = session

  return (
    <SessionFrame
      title={title}
      summary='Buổi cuối chặng'
      toggleLabel='Xem thêm'
      action={
        <Button
          size='xl'
          variant='outline'
          disabled={finish.isPending || !id}
          onClick={() =>
            id &&
            finish.mutate(id, {
              onError: () =>
                toast.error('Chưa lưu được, bạn thử lại sau một lát nhé.'),
            })
          }
        >
          Bỏ qua, sang chặng sau
        </Button>
      }
    >
      <p className='text-[15px]'>Bạn đã học xong các buổi của chặng này.</p>
    </SessionFrame>
  )
}
