import { pushConfig } from '@/features/notification/push.config'
import { buildServiceWorker } from '@/features/notification/push.service-worker'
import { SDK_VERSION } from 'firebase/app'

export const dynamic = 'force-static'

export function GET() {
  if (!pushConfig) return new Response(null, { status: 404 })

  return new Response(buildServiceWorker(pushConfig.firebase, SDK_VERSION), {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  })
}
