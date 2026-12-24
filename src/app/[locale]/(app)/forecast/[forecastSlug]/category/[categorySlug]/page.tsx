import { PART_GROUP } from '@/constants'
import { redirectToSet } from '../../../_lib/redirect-to-set'

interface PageProps {
  params: Promise<{
    locale: string
    forecastSlug: string
    categorySlug: string
  }>
}

export default async function CategoryRedirectPage({ params }: PageProps) {
  const { categorySlug, ...set } = await params
  redirectToSet(set, {
    part: PART_GROUP.PART2,
    category: categorySlug.toUpperCase(),
  })
}
