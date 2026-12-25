import { Button } from '@/components/ui/button'
import type { ReviewItem as Item } from '@/features/learning-path/learning-path.type'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import type { ReactNode } from 'react'
import ReviewItem from './review-item'

function Card({
  title,
  lead,
  items,
  children,
}: {
  title: string
  lead: string
  items: Item[]
  children?: ReactNode
}) {
  return (
    <section className='bg-card rounded-xl border px-6 pt-5.5 pb-2.5'>
      <h2 className='text-lg font-bold'>{title}</h2>
      <p className='text-muted-foreground pb-3 text-sm'>{lead}</p>
      <ul>
        {items.map((item) => (
          <ReviewItem key={item.question.id} item={item} />
        ))}
      </ul>
      {children}
    </section>
  )
}

/** The first questions of the list "Nên ôn". */
export function ReviewCard({ items }: { items: Item[] }) {
  if (items.length === 0) return null
  return (
    <Card
      title='Nên ôn'
      lead='Mấy câu này nói lại là dễ lên điểm nhất.'
      items={items}
    >
      <Button asChild variant='link' className='h-11 px-0'>
        <Link href={route.learningPathReview}>Xem tất cả</Link>
      </Button>
    </Card>
  )
}

/** After a session: one question to repeat, only a suggestion. */
export function RepeatCard({ item }: { item: Item }) {
  return (
    <Card
      title='Muốn nói thêm một câu?'
      lead='Trong buổi vừa rồi, câu này còn cải thiện được nhiều nhất.'
      items={[item]}
    />
  )
}
