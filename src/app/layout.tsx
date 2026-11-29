import envConfig from '@/envConfig'
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(envConfig.NEXT_PUBLIC_URL),
  verification: {
    google: 'drZL_vc7ErQoOh18jclBL2MBxVPqkvEV_yIaS7uZmCg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
