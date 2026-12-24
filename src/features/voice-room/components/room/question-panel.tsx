import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import VocabularyItem from '@/features/vocabulary/components/vocabulary-item'
import { useGetVocabularyQuery } from '@/features/vocabulary/vocabulary.query'
import { ChevronLeft, Pin } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import type { PinQuestion } from '../../voice-room.query'
import type { PinnedQuestion } from '../../voice-room.type'
import { QuestionPicker } from './question-picker'

interface QuestionPanelProps {
  question?: PinnedQuestion | null
  canPin: boolean
  pin: PinQuestion
}

export function QuestionPanel({ question, canPin, pin }: QuestionPanelProps) {
  const [isPicking, setIsPicking] = useState(false)

  if (canPin && (isPicking || !question)) {
    return (
      <div className='space-y-4'>
        {question && (
          <Button
            variant='link'
            onClick={() => setIsPicking(false)}
            className='h-11 px-0 font-semibold has-[>svg]:px-0'
          >
            <ChevronLeft />
            Câu đang ghim
          </Button>
        )}
        <QuestionPicker
          pinned={question}
          isPending={pin.isPending}
          onPin={(questionId) =>
            pin.mutate(questionId, {
              onSuccess: () => {
                setIsPicking(false)
                toast.success(
                  questionId ? 'Đã ghim câu mới cho cả phòng' : 'Đã bỏ ghim',
                )
              },
              onError: (error) => toast.error(error.message),
            })
          }
        />
      </div>
    )
  }

  if (!question) {
    return (
      <p className='text-muted-foreground py-6 text-center'>
        Chủ phòng ghim câu nào thì câu đó và từ nên thử hiện ở đây.
      </p>
    )
  }

  return (
    <div className='space-y-5'>
      {question.part === 2 && Boolean(question.bulletPoints?.length) && (
        <div lang='en' className='space-y-2'>
          <h3 className='font-bold'>You should say</h3>
          <ul className='list-disc space-y-1.5 pl-5'>
            {question.bulletPoints?.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}
      {question.part === 3 && question.parentContent && (
        <p className='text-muted-foreground'>
          Đi cùng cue card:{' '}
          <span lang='en' className='text-foreground font-medium'>
            {question.parentContent}
          </span>
        </p>
      )}
      <WordsToTry questionId={question.questionId} />
      {canPin && (
        <Button
          size='xl'
          variant='outline'
          onClick={() => setIsPicking(true)}
          className='w-full'
        >
          <Pin />
          Ghim câu khác
        </Button>
      )}
    </div>
  )
}

function WordsToTry({ questionId }: { questionId: string }) {
  const { data, isLoading } = useGetVocabularyQuery(questionId)

  if (isLoading) return <Skeleton className='h-40 rounded-xl' />
  if (!data?.data.length) {
    return <p className='text-muted-foreground'>Câu này chưa có từ gợi ý.</p>
  }

  return (
    <div>
      <h3 className='pb-3 font-bold'>Từ nên thử</h3>
      {data.data.map((word) => (
        <VocabularyItem key={word.id} vocabulary={word} />
      ))}
    </div>
  )
}
