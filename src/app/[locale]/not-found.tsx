import { Container } from '@/components/layout'
import { BrandLogo } from '@/components/shared/brand-logo'
import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { getTranslations } from 'next-intl/server'

export default async function LocaleNotFound() {
  const t = await getTranslations('errors')

  return (
    <Container
      className='flex min-h-dvh items-center'
      contentClassName='flex flex-col items-center text-center'
    >
      <Link href={route.home} className='mb-8'>
        <BrandLogo />
      </Link>
      <span className='text-primary text-8xl leading-none font-bold tracking-tight'>
        404
      </span>
      <h1 className='mt-4 text-2xl font-semibold tracking-tight'>
        {t('not_found_title')}
      </h1>
      <p className='text-muted-foreground mt-2 max-w-md text-sm'>
        {t('not_found_description')}
      </p>
      <Button asChild size='lg' className='mt-6'>
        <Link href={route.home}>{t('back_home')}</Link>
      </Button>
    </Container>
  )
}
