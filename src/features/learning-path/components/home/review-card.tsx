import { Button } from '@/components/ui/button'
import type { ReviewItem as Item } from '@/features/learning-path/learning-path.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import ReviewItem from './review-item'

export default function ReviewCard({ items }: { items: Item[] }) {
  if (items.length === 0) return null
  return (
    <section className='bg-card rounded-xl border px-6 pt-5.5 pb-2.5'>
      <h2 className='text-lg font-bold'>Nên ôn</h2>
      <p className='text-muted-foreground pb-3 text-sm'>
        Tới lúc nói lại mấy câu này để nhớ lâu hơn.
      </p>
      <ul>
        {items.map((item) => (
          <ReviewItem key={item.question.id} item={item} />
        ))}
      </ul>
      <Button asChild variant='link' className='h-11 px-0'>
        <Link href={route.learningPathReview}>Xem tất cả</Link>
      </Button>
    </section>
  )
}
