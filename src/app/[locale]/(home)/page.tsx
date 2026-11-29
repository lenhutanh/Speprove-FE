import type { Metadata } from 'next'
import LandingPageClient from './_components/landing-page-client'

export const metadata: Metadata = {
  title: {
    absolute: 'Speprove — Luyện thi IELTS Speaking thông minh',
  },
  description:
    'Luyện tập theo bộ đề Forecast mới nhất, thi thử Mock Test với giám khảo AI và giao lưu tại Voice Rooms.',
}

export default function LandingPage() {
  return <LandingPageClient />
}
