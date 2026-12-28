import { Container } from '@/components/layout'
import { AndroidIcon } from '@/components/shared/android-icon'
import { Credit } from '@/components/shared/credit'
import { Tree } from '@/components/shared/hill-scene'
import { MapPin } from '@/components/shared/map-pin'
import { RoadLine } from '@/components/shared/road-parts'
import { Button } from '@/components/ui/button'
import envConfig from '@/config/env'
import { WELCOME_CREDITS } from '@/features/billing/pricing.constants'
import { SCORING_ID } from '../home.constants'
import { StartButton } from './start-button'

export function HeroSection() {
  const androidApkUrl = envConfig.NEXT_PUBLIC_ANDROID_APK_URL

  return (
    <section className='bg-mint overflow-hidden'>
      <Container
        className='pt-10 pb-0 sm:pt-14'
        contentClassName='flex flex-col items-start gap-5'
      >
        <h1 className='max-w-[17ch] text-[38px] leading-[1.08] font-bold tracking-[-0.035em] text-balance sm:text-6xl lg:text-[66px]'>
          Đi từng đoạn ngắn tới band Speaking bạn cần
        </h1>
        <p className='text-leaf max-w-[54ch] text-lg'>
          Speprove đo trình độ của bạn, xếp bài vào những ngày bạn rảnh, chấm
          từng câu trả lời và chỉ ra chỗ cần sửa.
        </p>
        <div className='flex flex-wrap items-center gap-3'>
          <StartButton>Tạo lộ trình miễn phí</StartButton>
          <Button asChild variant='outline' size='xl' className='h-14'>
            <a href={`#${SCORING_ID}`}>Xem một bài được chấm</a>
          </Button>
          {androidApkUrl && (
            <Button
              asChild
              variant='ghost'
              size='xl'
              className='text-leaf hover:bg-mint-strong/60 hover:text-foreground h-14'
            >
              <a href={androidApkUrl} rel='noopener noreferrer'>
                <AndroidIcon />
                Tải bản Android (APK)
              </a>
            </Button>
          )}
        </div>
        <p className='text-leaf text-[15px]'>
          Tặng <Credit amount={WELCOME_CREDITS} /> khi tạo tài khoản, đủ cho 3
          buổi luyện đầu tiên.
        </p>
      </Container>
      <HeroScene />
    </section>
  )
}

function HeroScene() {
  return (
    <svg
      aria-hidden
      viewBox='0 0 1360 330'
      preserveAspectRatio='xMidYMax slice'
      className='block h-[clamp(210px,44vw,330px)] w-full'
    >
      <path
        d='M0 120 C 220 60 420 130 640 90 S 1080 20 1360 70 V330 H0Z'
        className='fill-hill-1'
      />
      <path
        d='M0 190 C 260 140 520 210 800 160 S 1200 110 1360 150 V330 H0Z'
        className='fill-hill-2'
      />
      <Tree x={110} y={142} size={24} tone={0} />
      <Tree x={152} y={158} size={15} tone={2} />
      <Tree x={980} y={104} size={24} tone={1} />
      <Tree x={1024} y={122} size={15} tone={0} />
      <Tree x={1250} y={176} size={22} tone={0} />
      <Tree x={320} y={262} size={18} tone={1} />
      <Tree x={900} y={280} size={20} tone={0} />
      <RoadLine
        d='M-20 236 C 140 236 260 180 420 196 S 700 250 860 214 S 1100 150 1130 206 C 1160 262 680 214 680 330 V350'
        className='stroke-24 lg:stroke-36'
        nonScaling
      />
      <circle
        cx='566'
        cy='224'
        r='15'
        className='fill-primary stroke-road'
        strokeWidth='5'
      />
      <MapPin x={535} y={138} width={62} height={78} />
    </svg>
  )
}
