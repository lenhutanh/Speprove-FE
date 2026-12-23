import Container from '@/components/layout/container'
import MockTestResult from '@/features/practice/components/mock-test-result/mock-test-result'

interface PageProps {
  params: Promise<{
    mockTestId: string
    locale: string
  }>
}

export default async function Page({ params }: PageProps) {
  const { mockTestId } = await params

  return (
    <Container size='narrow'>
      <MockTestResult mockTestId={mockTestId} />
    </Container>
  )
}
