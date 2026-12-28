import ReviewListView from '@/features/learning-path/components/review/review-list-view'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Nên ôn' }

export default function ReviewPage() {
  return <ReviewListView />
}
