import { logo } from '@/assets'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import Image from 'next/image'

export function AdminBrand() {
  return (
    <Link href={route.admin} className='flex items-center gap-2'>
      <Image
        src={logo}
        alt=''
        width={28}
        height={28}
        className='size-7'
        priority
      />
      <span>
        <strong className='block text-[17px] leading-5 font-bold tracking-tight'>
          Speprove
        </strong>
        <span className='text-muted-foreground block text-[13px] leading-4'>
          Quản trị
        </span>
      </span>
    </Link>
  )
}
