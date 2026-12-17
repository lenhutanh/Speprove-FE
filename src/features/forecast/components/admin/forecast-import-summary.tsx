import { Badge } from '@/components/ui/badge'
import type { ImportForecastPayload } from '../../forecast.types'

export function ImportSummary({ data }: { data: ImportForecastPayload }) {
  const part1Questions = data.part1.reduce(
    (sum, topic) => sum + topic.questions.length,
    0,
  )
  const part3Questions = data.part23.reduce(
    (sum, card) => sum + card.part3Questions.length,
    0,
  )

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Badge variant='secondary'>
        Quý {data.quarter} / {data.year}
      </Badge>
      <Badge variant='outline'>
        Part 1: {data.part1.length} chủ đề ({part1Questions} câu)
      </Badge>
      <Badge variant='outline'>
        Part 2 & 3: {data.part23.length} cue card ({part3Questions} câu Part 3)
      </Badge>
    </div>
  )
}
