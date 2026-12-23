import { PART_GROUP } from '@/constants'
import { redirectToSet } from '../../../_lib/redirect-to-set'

interface PageProps {
  params: Promise<{
    locale: string
    forecastSlug: string
    cueCardSlug: string
  }>
}

export default async function CueCardRedirectPage({ params }: PageProps) {
  const { cueCardSlug, ...set } = await params
  redirectToSet(set, {
    part: PART_GROUP.PART2,
    unit: cueCardSlug.split('.')[1] ?? '',
  })
}
