'use client'

import { Container } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { motion } from 'framer-motion'
import { AlertTriangle, Lightbulb, Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'

const HERO_CRITERIA = [
  { label: 'Trôi chảy & Mạch lạc (Fluency)', score: '7.0 / 9.0', width: '77%' },
  {
    label: 'Phát âm chính xác (Pronunciation)',
    score: '8.0 / 9.0',
    width: '88%',
  },
  {
    label: 'Vốn từ vựng (Lexical Resource)',
    score: '7.5 / 9.0',
    width: '83%',
  },
  { label: 'Ngữ pháp đa dạng (Grammar)', score: '7.0 / 9.0', width: '77%' },
] as const

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
}

export function HeroSection() {
  const t = useTranslations('home')

  return (
    <section className='bg-background relative overflow-hidden pt-6 pb-16 sm:pt-20 sm:pb-24'>
      <Container className='pt-0'>
        <motion.div
          initial='hidden'
          animate='visible'
          variants={containerVariants}
          className='grid grid-cols-1 items-center gap-12 lg:grid-cols-12'
        >
          <div className='space-y-6 text-center lg:col-span-7 lg:text-left'>
            <motion.div
              variants={itemVariants}
              className='bg-accent text-foreground/80 border-border/60 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold'
            >
              <Sparkles className='h-3.5 w-3.5 fill-blue-500/20 text-blue-500' />
              <span>Giám Khảo AI</span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className='text-foreground text-3xl leading-[1.15] font-extrabold tracking-tight sm:text-4xl lg:text-5xl'
            >
              {t('hero.title')}
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className='text-muted-foreground mx-auto max-w-2xl text-base leading-relaxed font-normal sm:text-lg lg:mx-0'
            >
              {t('hero.subtitle')}
            </motion.p>

            <motion.div
              variants={itemVariants}
              className='flex flex-wrap items-center justify-center gap-4 pt-2 lg:justify-start'
            >
              <Button
                asChild
                size='lg'
                className='h-12 cursor-pointer rounded-xl px-6 text-sm font-bold shadow-sm'
              >
                <Link href={route.forecast}>{t('hero.cta_practice')}</Link>
              </Button>
              <Button
                asChild
                variant='outline'
                size='lg'
                className='border-border/80 hover:bg-accent h-12 cursor-pointer rounded-xl px-6 text-sm font-bold'
              >
                <Link href={route.mockTest}>{t('hero.cta_mock')}</Link>
              </Button>
            </motion.div>
          </div>

          <motion.div
            variants={itemVariants}
            className='flex justify-center lg:col-span-5 lg:justify-end'
          >
            <div className='bg-card border-border/80 relative w-full max-w-[440px] space-y-5 overflow-hidden rounded-2xl border p-6 shadow-md'>
              <div className='border-border/60 flex items-center justify-between border-b pb-4'>
                <div className='flex items-center gap-2.5'>
                  <div className='bg-primary/10 text-primary flex h-9 w-9 items-center justify-center rounded-lg font-bold'>
                    AI
                  </div>
                  <div>
                    <div className='text-muted-foreground text-[10px] font-bold tracking-wider uppercase'>
                      Báo cáo chi tiết
                    </div>
                    <div className='text-foreground text-sm font-extrabold'>
                      Speprove AI Assessment
                    </div>
                  </div>
                </div>
                <div className='flex flex-col items-end'>
                  <div className='text-muted-foreground text-[10px] font-bold uppercase'>
                    Overall
                  </div>
                  <div className='flex items-baseline gap-0.5 text-emerald-600 dark:text-emerald-400'>
                    <span className='text-3xl leading-none font-black'>
                      7.5
                    </span>
                    <span className='text-xs font-semibold'>Band</span>
                  </div>
                </div>
              </div>

              <div className='space-y-3'>
                {HERO_CRITERIA.map((criterion) => (
                  <div key={criterion.label}>
                    <div className='mb-1 flex justify-between text-xs font-semibold'>
                      <span className='text-foreground/80'>
                        {criterion.label}
                      </span>
                      <span className='text-foreground'>{criterion.score}</span>
                    </div>
                    <div className='bg-accent h-2 w-full overflow-hidden rounded-full'>
                      <div
                        className='h-full rounded-full bg-emerald-500'
                        style={{ width: criterion.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className='border-border/40 space-y-2.5 border-t pt-3'>
                <div className='text-muted-foreground text-[10px] font-bold tracking-wider uppercase'>
                  Đánh giá chi tiết của AI
                </div>

                <div className='flex items-start gap-2.5 rounded-xl border border-red-500/10 bg-red-500/5 p-3 text-xs text-red-700 dark:text-red-400'>
                  <AlertTriangle className='mt-0.5 h-4 w-4 flex-shrink-0 text-red-500' />
                  <div>
                    <p className='mb-0.5 font-bold'>Lỗi Ngữ pháp</p>
                    <p className='text-muted-foreground leading-normal'>
                      Bạn nói:{' '}
                      <span className='text-red-500/80 line-through'>
                        {'"he do not"'}
                      </span>{' '}
                      &rarr; Nên sửa:{' '}
                      <span className='text-foreground font-semibold dark:text-red-300'>
                        {'"he doesn\'t"'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className='flex items-start gap-2.5 rounded-xl border border-amber-500/10 bg-amber-500/5 p-3 text-xs text-amber-700 dark:text-amber-400'>
                  <Lightbulb className='mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500' />
                  <div>
                    <p className='mb-0.5 font-bold'>Gợi ý từ vựng 7.0+</p>
                    <p className='text-muted-foreground leading-normal'>
                      Thay vì:{' '}
                      <span className='text-amber-600/80 italic'>
                        {'"very hard"'}
                      </span>{' '}
                      &rarr; Nên dùng:{' '}
                      <span className='text-foreground font-semibold dark:text-amber-300'>
                        {'"laborious / arduous"'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  )
}
