import { redirectToSet } from '../../_lib/redirect-to-set'

interface PageProps {
  params: Promise<{ locale: string; forecastSlug: string; topicSlug: string }>
}

export default async function TopicRedirectPage({ params }: PageProps) {
  const { topicSlug, ...set } = await params
  redirectToSet(set, { unit: topicSlug.split('.')[1] ?? '' })
}
