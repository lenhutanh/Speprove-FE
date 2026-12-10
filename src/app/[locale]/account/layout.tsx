import AppHeader from '@/app/[locale]/_components/app-header'
import React from 'react'

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <AppHeader />
      {children}
    </>
  )
}
