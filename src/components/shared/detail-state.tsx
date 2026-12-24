import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from '@/i18n/navigation'
import { FileQuestion } from 'lucide-react'

interface DetailStateProps {
  isLoading: boolean
  /** What this page is about, in lower case */
  noun: string
  back: { href: string; label: string }
}

/** An admin page of one item, while that item is loading or when it is gone. */
export function DetailState({ isLoading, noun, back }: DetailStateProps) {
  if (isLoading) {
    return (
      <div className='space-y-5' aria-busy='true'>
        <Skeleton className='h-9 w-64 rounded-xl' />
        <Skeleton className='h-72 w-full rounded-xl' />
      </div>
    )
  }

  return (
    <EmptyState
      icon={<FileQuestion />}
      title={`Không tìm thấy ${noun} này`}
      description='Có thể mục này đã bị xóa, hoặc đường dẫn chưa đúng.'
      action={
        <Button asChild variant='outline' size='touch'>
          <Link href={back.href}>{back.label}</Link>
        </Button>
      }
      className='border-solid'
    />
  )
}
