import { Container } from '@/components/layout'
import { Credit } from '@/components/shared/credit'
import { Tree } from '@/components/shared/hill-scene'
import { RoadFlag, RoadLine } from '@/components/shared/road-parts'
import { StartButton } from './start-button'

export function FinishSection() {
  return (
    <section className='bg-hill-2 relative flex min-h-85 items-end overflow-hidden lg:h-105'>
      <svg
        aria-hidden
        viewBox='0 0 1360 420'
        preserveAspectRatio='xMidYMin slice'
        className='absolute inset-0 size-full max-lg:hidden'
      >
        <path
          d='M0 260 C 260 200 520 280 760 220 S 1180 120 1360 170 V420 H0Z'
          className='fill-hill-3'
        />
        <Tree x={1040} y={90} size={16} tone={0} />
        <Tree x={790} y={170} size={20} tone={1} />
        <Tree x={1290} y={170} size={24} tone={0} />
        <Tree x={1010} y={210} size={18} tone={1} />
        <RoadLine
          d='M680 -20 V0 C 680 90 900 60 940 140 S 800 260 920 300 S 1100 290 1130 236'
          className='stroke-36'
          nonScaling
        />
        <RoadFlag x={1130} y={236} height={150} />
      </svg>
      <Container
        className='py-11'
        contentClassName='flex flex-col items-start gap-4'
      >
        <h2 className='max-w-[20ch] text-3xl font-bold tracking-tight text-balance sm:text-[46px] sm:leading-[1.14]'>
          Cứ nửa band là một mốc để ăn mừng
        </h2>
        <p className='text-leaf max-w-[48ch] text-[17px]'>
          Tới mốc, bạn làm bài kiểm tra miễn phí. Qua mốc thì nhận{' '}
          <Credit amount={50} /> và đi tiếp.
        </p>
        <StartButton>Bắt đầu đoạn đầu tiên</StartButton>
      </Container>
    </section>
  )
}
