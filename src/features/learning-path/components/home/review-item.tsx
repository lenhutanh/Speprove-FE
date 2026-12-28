import { Button } from '@/components/ui/button'
import type { ReviewItem as Item } from '@/features/learning-path/learning-path.type'
import {
  improveText,
  questionHref,
} from '@/features/learning-path/learning-path.util'
import { Link } from '@/i18n/navigation'

/** A question that is worth repeating: its newest score and one thing to improve. */
export default function ReviewItem({ item }: { item: Item }) {
  const { question, part, band } = item
  const href = questionHref(question)
  const improve = improveText(item)

  return (
    <li className='flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t py-3'>
      <div className='min-w-0 flex-[1_1_12rem]'>
        <p lang='en' className='line-clamp-2 text-[15px] font-semibold'>
          {question.content}
        </p>
        <p className='text-muted-foreground text-sm'>
          Part {part}, lần gần nhất {band.toFixed(1)}.{improve && ` ${improve}`}
        </p>
      </div>
      {href && (
        <Button asChild variant='outline' size='touch'>
          <Link href={href}>Luyện lại</Link>
        </Button>
      )}
    </li>
  )
}
