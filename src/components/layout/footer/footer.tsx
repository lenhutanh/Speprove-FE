import { Container } from '@/components/layout'
import { PRACTICE_NAV, PRICING_NAV } from '@/components/layout/learner-nav'
import { BrandLogo } from '@/components/shared/brand-logo'
import envConfig from '@/config/env'
import { Link } from '@/i18n/navigation'
import route from '@/routes'

const LINK_CLASS =
  'text-muted-foreground hover:text-foreground flex min-h-9 items-center text-[15px]'

export default function Footer() {
  const supportUrl = envConfig.NEXT_PUBLIC_SUPPORT_URL
  const androidApkUrl = envConfig.NEXT_PUBLIC_ANDROID_APK_URL

  return (
    <footer className='bg-card border-t'>
      <Container
        className='pt-11 pb-9'
        contentClassName='flex flex-wrap gap-x-18 gap-y-8'
      >
        <div className='flex basis-75 flex-col items-start gap-3 md:flex-1'>
          <Link href={route.home}>
            <BrandLogo />
          </Link>
          <p className='text-muted-foreground max-w-[40ch] text-[15px]'>
            Luyện nói IELTS Speaking theo lộ trình của riêng bạn.
          </p>
          <p className='text-muted-foreground text-sm'>
            © {new Date().getFullYear()} Speprove
          </p>
        </div>
        <nav aria-label='Luyện tập' className='flex flex-col gap-1'>
          <p className='text-[15px] font-bold'>Luyện tập</p>
          {PRACTICE_NAV.map(({ href, label }) => (
            <Link key={href} href={href} className={LINK_CLASS}>
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label='Hỗ trợ' className='flex flex-col gap-1'>
          <p className='text-[15px] font-bold'>Hỗ trợ</p>
          <Link href={PRICING_NAV.href} className={LINK_CLASS}>
            {PRICING_NAV.label}
          </Link>
          {androidApkUrl && (
            <a
              href={androidApkUrl}
              rel='noopener noreferrer'
              className={LINK_CLASS}
            >
              Tải bản Android (APK)
            </a>
          )}
          {supportUrl && (
            <a href={supportUrl} className={LINK_CLASS}>
              Liên hệ
            </a>
          )}
        </nav>
      </Container>
    </footer>
  )
}
