import ProgressView from '@/features/learning-path/components/progress/progress-view'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Tiến bộ' }

export default function ProgressPage() {
  return <ProgressView />
}
