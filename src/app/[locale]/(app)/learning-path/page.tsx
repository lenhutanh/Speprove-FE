import LearningPathView from '@/features/learning-path/components/home/learning-path-view'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Lộ trình' }

export default function LearningPathPage() {
  return <LearningPathView />
}
