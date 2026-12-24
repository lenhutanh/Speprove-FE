import type { Metadata } from 'next'
import { FaqSection } from './_components/faq-section'
import { FinishSection } from './_components/finish-section'
import { HeroSection } from './_components/hero-section'
import { JourneySection } from './_components/journey-section'
import { PricingSection } from './_components/pricing-section'

export const metadata: Metadata = {
  title: { absolute: 'Speprove: luyện IELTS Speaking theo lộ trình của bạn' },
}

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <JourneySection />
      <FinishSection />
      <PricingSection />
      <FaqSection />
    </>
  )
}
