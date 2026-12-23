import AppHeader from '@/app/[locale]/_components/app-header'
import type { ReactNode } from 'react'

export default function WithHeaderLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <>
      <AppHeader />
      {children}
    </>
  )
}
