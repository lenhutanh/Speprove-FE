import { logo } from '@/assets'
import { cn } from 'cn'
import Image from 'next/image'

interface BrandLogoProps {
  className?: string
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <Image
        src={logo}
        alt=''
        width={32}
        height={32}
        className='size-8'
        priority
      />
      <span className='text-xl font-bold tracking-tight'>Speprove</span>
    </span>
  )
}
