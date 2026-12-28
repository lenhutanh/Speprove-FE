import { Container } from '@/components/layout'
import { Credit } from '@/components/shared/credit'
import { TILE_CLASS } from '@/components/shared/tile'
import { UserAvatar } from '@/components/shared/user-avatar'
import { VoiceBars } from '@/components/shared/voice-bars'
import { Badge } from '@/components/ui/badge'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { cn } from 'cn'
import type { ReactNode } from 'react'
import { SCORING_ID } from '../home.constants'
import { RoadStep } from './road-step'
import { ScoringDemo } from './scoring-demo'

const BANDS = ['5.5', '6.0', '6.5', '7.0', '7.5']
const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
const CHOSEN = ['6.5', 'T2', 'T4', 'T6']

const TASKS = [
  {
    title: 'Trả lời cue card',
    detail: 'Describe a quiet place you like to visit',
    part: 'Part 2',
  },
  {
    title: 'Ôn 8 từ vựng của cue card',
    detail: 'Đánh dấu từ đã nhớ',
    part: '',
  },
  {
    title: 'Trả lời, rồi nói lại cho trôi chảy hơn',
    detail: 'Why do people look for quiet places?',
    part: 'Part 3',
  },
]

const TOPICS = [
  ['Cooking', 'Part 1'],
  ['Public transport', 'Part 1'],
  ['Describe a quiet place you like to visit', 'Part 2, 3'],
  ['Describe a meal you cooked for others', 'Part 2, 3'],
]

const TEST_PARTS = [
  ['Part 1', '4–5 phút', '9 câu'],
  ['Part 2', '3–4 phút', '1 cue card'],
  ['Part 3', '4–5 phút', '4 câu'],
  ['Cả bài thi', '11–14 phút', '14 câu'],
]

const PEOPLE = [
  { name: 'Minh', status: 'Chủ phòng', isSpeaking: false },
  { name: 'Hà', status: 'Đang nói', isSpeaking: true },
  { name: 'An', status: 'Bạn', isSpeaking: false },
]

/** The six things the app does, each with a small picture of the real screen. */
export function JourneySection() {
  return (
    <section className='bg-hill-2'>
      <RoadTurn />
      <Container className='py-0'>
        <ol>
          <RoadStep
            number={1}
            title='Kể mục tiêu, nhận điểm xuất phát'
            description='Trả lời 5 câu hỏi ngắn. Đã có band thì bạn nhập vào. Chưa có thì nói 6 câu trong khoảng 7 phút, miễn phí, là biết mình đang ở đâu.'
          >
            <Tiles title='Bạn muốn đạt band bao nhiêu?' names={BANDS} />
            <Tiles title='Bạn rảnh ngày nào?' names={DAYS} />
          </RoadStep>
          <RoadStep
            number={2}
            title='Mở trang ra là biết hôm nay học gì'
            description='Bạn chọn ngày và thời lượng, Speprove xếp bài cho từng buổi theo tiêu chí bạn đang yếu nhất. Lỡ một buổi thì buổi đó chờ bạn tới cuối tuần.'
          >
            <SessionDemo />
          </RoadStep>
          <RoadStep
            number={3}
            id={SCORING_ID}
            title='Nói xong là thấy chỗ cần sửa'
            description='Mỗi câu trả lời có điểm theo 4 tiêu chí IELTS. Lỗi được đánh dấu ngay trên lời bạn nói, thường sau 1 đến 2 phút. Bấm vào từng tiêu chí để xem thử.'
          >
            <ScoringDemo />
          </RoadStep>
          <RoadStep
            number={4}
            title='Luyện câu nào cũng được, theo bộ đề Forecast'
            description='Ngoài lộ trình, bạn tự chọn chủ đề trong bộ Forecast theo quý. Mỗi câu có gợi ý từ vựng, và bảng vàng để nghe những bài được chia sẻ.'
            link={<StepLink href={route.forecast}>Xem các chủ đề</StepLink>}
          >
            <ForecastDemo />
          </RoadStep>
          <RoadStep
            number={5}
            title='Thi thử như ngày thi thật'
            description='Giám khảo AI đọc câu hỏi, Part 2 có 1 phút chuẩn bị và chỗ ghi chú. Chọn từng phần hoặc thi cả bài, rồi nhận band tổng.'
          >
            <MockTestDemo />
          </RoadStep>
          <RoadStep
            number={6}
            title='Luyện với người thật khi muốn đổi gió'
            description='Vào phòng luyện nói từ 2 đến 10 người, ghim một câu hỏi rồi lần lượt trả lời. Muốn riêng tư thì tự mở phòng rồi gửi link mời.'
            link={
              <StepLink href={route.voiceRooms}>Xem các phòng đang mở</StepLink>
            }
          >
            <RoomDemo />
          </RoadStep>
        </ol>
      </Container>
    </section>
  )
}

/** On phones the road goes from the middle of the picture above to the left edge. */
function RoadTurn() {
  return (
    <Container className='py-0 lg:hidden'>
      <div aria-hidden className='relative h-22.5 w-full'>
        <svg
          viewBox='0 0 100 100'
          preserveAspectRatio='none'
          className='absolute top-0 left-[22px] h-[calc(100%+1px)] w-[calc(50%-22px)] overflow-visible'
          fill='none'
        >
          <path
            d='M100 0 C 100 55 0 45 0 100'
            vectorEffect='non-scaling-stroke'
            className='stroke-road stroke-24'
          />
          <path
            d='M100 0 C 100 55 0 45 0 100'
            vectorEffect='non-scaling-stroke'
            className='stroke-road-dash stroke-3 [stroke-dasharray:12_12]'
          />
        </svg>
      </div>
    </Container>
  )
}

function StepLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className='text-mint-foreground flex min-h-11 items-center font-semibold underline underline-offset-4'
    >
      {children}
    </Link>
  )
}

function DemoTitle({ children }: { children: ReactNode }) {
  return <p className='text-lg font-bold'>{children}</p>
}

function Tiles({ title, names }: { title: string; names: string[] }) {
  return (
    <>
      <DemoTitle>{title}</DemoTitle>
      <div className='flex flex-wrap gap-2'>
        {names.map((name) => (
          <span
            key={name}
            className={cn(
              TILE_CLASS,
              'hover:bg-card grid min-h-11 place-items-center px-4 font-bold',
              CHOSEN.includes(name) &&
                'border-primary bg-mint hover:bg-mint shadow-[inset_0_0_0_1px_var(--primary-ink)]',
            )}
          >
            {name}
          </span>
        ))}
      </div>
    </>
  )
}

function SessionDemo() {
  return (
    <>
      <div className='flex items-baseline justify-between gap-3'>
        <DemoTitle>Buổi hôm nay</DemoTitle>
        <span className='text-muted-foreground text-sm'>30 phút</span>
      </div>
      <ol className='divide-y border-t'>
        {TASKS.map(({ title, detail, part }, index) => (
          <li key={title} className='flex items-center gap-3 py-3 text-[15px]'>
            <span
              aria-hidden
              className='bg-muted grid size-7.5 shrink-0 place-items-center rounded-full text-sm font-bold'
            >
              {index + 1}
            </span>
            <span className='min-w-0 flex-1'>
              <span className='block font-semibold'>{title}</span>
              <span className='text-muted-foreground'>{detail}</span>
            </span>
            <span className='shrink-0 text-sm'>{part}</span>
          </li>
        ))}
      </ol>
      <p className='bg-sun text-sun-foreground rounded-xl px-4 py-3 text-[15px] font-semibold'>
        Còn 4 buổi nữa là nhận <Credit amount={20} />
      </p>
    </>
  )
}

function ForecastDemo() {
  return (
    <>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <DemoTitle>Forecast quý 3, 2026</DemoTitle>
        <Badge className='bg-mint-strong text-mint-foreground rounded-lg px-2.5 py-1 text-[13px]'>
          Đang hiệu lực
        </Badge>
      </div>
      <ul className='divide-y border-t'>
        {TOPICS.map(([name, part]) => (
          <li
            key={name}
            className='flex min-h-13 items-center justify-between gap-3 py-2'
          >
            <span lang='en' className='font-medium'>
              {name}
            </span>
            <span className='text-muted-foreground shrink-0 text-sm'>
              {part}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}

function MockTestDemo() {
  return (
    <>
      <div className='bg-mint flex flex-col items-center gap-3 rounded-xl px-4 py-6 text-center'>
        <VoiceBars className='h-12 gap-1.25 *:w-1.5' />
        <p className='text-[17px] font-bold'>Giám khảo đang nói</p>
        <p className='text-leaf text-[15px]'>
          Câu hỏi không hiện chữ, bạn phải nghe như khi thi thật
        </p>
      </div>
      <ul className='divide-y border-t text-[15px] max-lg:hidden'>
        {TEST_PARTS.map(([part, time, size]) => (
          <li
            key={part}
            className='grid min-h-12.5 grid-cols-[1fr_1fr_auto] items-center gap-3'
          >
            <span className='font-semibold'>{part}</span>
            <span className='text-muted-foreground'>{time}</span>
            <span>{size}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function RoomDemo() {
  return (
    <>
      <DemoTitle>Luyện phản xạ Part 2, chủ đề Du lịch</DemoTitle>
      <ul className='grid grid-cols-3 gap-3 py-2 text-center text-sm'>
        {PEOPLE.map(({ name, status, isSpeaking }, index) => (
          <li key={name} className='flex flex-col items-center gap-1.5'>
            <UserAvatar
              name={name}
              src={`/landing/person-${index + 1}.svg`}
              className={cn(
                'size-14.5 ring-4',
                isSpeaking ? 'ring-tree-2' : 'ring-mint',
              )}
            />
            <span className='mt-1 font-semibold'>{name}</span>
            <span className='text-muted-foreground'>{status}</span>
          </li>
        ))}
      </ul>
      <div className='bg-mint rounded-xl px-4 py-3.5 text-[15px]'>
        <p className='text-leaf'>Câu hỏi cả phòng đang luyện</p>
        <p lang='en' className='font-semibold'>
          Describe a trip that did not go as planned
        </p>
      </div>
    </>
  )
}
