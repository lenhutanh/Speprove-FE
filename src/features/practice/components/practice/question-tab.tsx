import { SoundButton } from '@/components/shared/audio-player'
import { Badge } from '@/components/ui/badge'
import type { ForecastQuestionType } from '@/types'

interface QuestionTabProps {
  question: ForecastQuestionType
  audioUrl?: string
  isAudioLoading: boolean
  autoPlay: boolean
}

export function QuestionTab({
  question,
  audioUrl,
  isAudioLoading,
  autoPlay,
}: QuestionTabProps) {
  return (
    <div className='flex flex-col items-start gap-5'>
      <Badge variant='secondary' className='px-3 py-1 text-sm'>
        Part {question.part}
      </Badge>
      <h1
        lang='en'
        className='text-[26px] leading-tight font-bold tracking-tight text-balance sm:text-4xl'
      >
        {question.content}
      </h1>
      {question.part === 2 && question.bulletPoints.length > 0 && (
        <div lang='en' className='space-y-2 text-lg'>
          <p className='font-semibold'>You should say</p>
          <ul className='list-disc space-y-1.5 pl-5'>
            {question.bulletPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      )}
      <SoundButton
        showLabel
        label='Nghe câu hỏi'
        url={audioUrl}
        loading={isAudioLoading}
        autoPlay={autoPlay}
      />
      {question.part === 3 && question.parent && (
        <p className='text-muted-foreground'>
          Đi cùng cue card:{' '}
          <span lang='en' className='text-foreground font-medium'>
            {question.parent.content}
          </span>
        </p>
      )}
    </div>
  )
}
