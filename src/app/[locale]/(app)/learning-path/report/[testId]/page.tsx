import { Container } from '@/components/layout'
import StageReport from '@/features/learning-path/components/test-result/stage-report'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Báo cáo chặng' }

interface PageProps {
  params: Promise<{ testId: string }>
}

export default async function StageReportPage({ params }: PageProps) {
  const { testId } = await params

  return (
    <Container size='narrow'>
      <StageReport testId={testId} />
    </Container>
  )
}
