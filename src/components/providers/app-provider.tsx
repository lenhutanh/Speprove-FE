'use client'

import { FullPageLoading } from '@/components/shared/loading'
import { useAppLoadingStore } from '@/store'

export default function AppProvider({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { loading: appLoading } = useAppLoadingStore()

  return (
    <>
      {children}
      <FullPageLoading show={appLoading} />
    </>
  )
}
