'use client'

import { Container } from '@/components/layout'
import { ErrorState } from '@/components/shared/error-state'
import { ResultMessage } from '@/components/shared/result-message'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import GoalDialog from '@/features/learning-path/components/goal-dialog'
import {
  DAY_STATE,
  SESSION_KIND,
  STOP_STATE,
  TEST_STATE,
} from '@/features/learning-path/learning-path.constants'
import { useLearningPathQuery } from '@/features/learning-path/learning-path.query'
import type {
  GoalDraft,
  LearningPath,
  PathSession,
  PathStop,
  PathWeek,
} from '@/features/learning-path/learning-path.type'
import {
  currentMilestone,
  dayInSentence,
  givenName,
  sessionName,
  stageFocus,
  stageTitle,
} from '@/features/learning-path/learning-path.util'
import { LEVEL_TEST_TYPE } from '@/features/practice/mock-test.constants'
import { useRequiredUser } from '@/hooks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { toIsoDate } from '@/utils'
import { cn } from 'cn'
import { Route, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import GoalCard from './goal-card'
import JourneyRoad from './journey-road'
import MiniTestCard from './mini-test-card'
import PathEncouragement from './path-encouragement'
import PathNews from './path-news'
import PathNotices from './path-notices'
import { RepeatCard, ReviewCard } from './review-card'
import ReviewSession from './review-session'
import SessionCard from './session-card'
import StarterView from './starter-view'
import StepRoad from './step-road'
import WeekCard from './week-card'

const VIEW = { STEP: 'step', JOURNEY: 'journey' } as const
type View = (typeof VIEW)[keyof typeof VIEW]

/** The session of today, by its kind. */
function OpenSession({
  title,
  session,
  band,
  testReward,
}: {
  title: string
  session: PathSession
  band: number | undefined
  testReward: number
}) {
  switch (session.kind) {
    case SESSION_KIND.REVIEW:
      return <ReviewSession title={title} session={session} band={band} />
    case SESSION_KIND.MINI_TEST:
      return (
        <MiniTestCard title={title} session={session} reward={testReward} />
      )
    default:
      return <SessionCard title={title} session={session} />
  }
}

function PathSkeleton() {
  return (
    <div className='space-y-6 p-4 lg:p-0' aria-busy>
      <Skeleton className='h-105 rounded-2xl' />
      <div className='grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]'>
        <Skeleton className='h-80 rounded-xl' />
        <Skeleton className='h-52 rounded-xl' />
      </div>
    </div>
  )
}

interface ActivePathProps {
  path: LearningPath
  name: string
  onAdjust: (offer?: Partial<GoalDraft>) => void
}

/** Why a session shows no questions. */
function closedNote({ state }: PathStop, week: PathWeek | null): string {
  if (state === STOP_STATE.DONE) return 'Bạn đã học xong buổi này.'
  if (state !== STOP_STATE.NEXT) {
    return 'Câu của buổi này hiện ra khi bạn học xong các buổi trước.'
  }
  const isWeekDone = !week?.days.some((day) => day.state === DAY_STATE.NEXT)
  return isWeekDone
    ? 'Câu của buổi này hiện ra khi tuần mới bắt đầu.'
    : 'Bộ đề chưa có câu hợp với buổi này. Bạn quay lại sau nhé.'
}

function ActivePath({ path, name, onAdjust }: ActivePathProps) {
  const { step, session, week, journey, goal, level, test, review, repeat } =
    path
  const nextStop = step?.stops.find((stop) => stop.state === STOP_STATE.NEXT)
  const [view, setView] = useState<View>(VIEW.STEP)
  const [picked, setPicked] = useState<number | null>(null)

  const selected =
    step?.stops.find((stop) => stop.number === picked) ?? nextStop
  const isOther = selected !== nextStop
  const nextBand = currentMilestone(path)?.band
  const isToday = session ? session.date <= toIsoDate(new Date()) : false
  const milestones = journey?.milestones ?? []
  // Tests that the page does not push: they wait on the card of the goal
  const isQuietTest =
    test?.state === TEST_STATE.AVAILABLE &&
    (test.kind === LEVEL_TEST_TYPE.PLACEMENT || test.points > 0)

  const backButton = (
    <Button variant='outline' size='xl' onClick={() => setPicked(null)}>
      Về buổi tiếp theo
    </Button>
  )

  return (
    <div className='flex flex-1 flex-col lg:gap-6'>
      <section
        aria-label='Con đường luyện tập'
        className='bg-mint overflow-hidden lg:rounded-2xl'
      >
        <div className='flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-4 pt-4 pb-2 lg:px-7 lg:pt-6.5'>
          <div className='space-y-1.5 lg:flex-1'>
            <h1 className='text-xl font-bold tracking-tight text-balance lg:text-3xl'>
              Chào {name},{' '}
              {session && isToday && (
                <span className='hidden lg:inline'>
                  hôm nay mình đi tiếp {sessionName(session).toLowerCase()} nhé
                </span>
              )}
              <span className={cn(session && isToday && 'lg:hidden')}>
                mình đi tiếp nhé
              </span>
            </h1>
            {view === VIEW.JOURNEY ? (
              <p className='text-leaf hidden lg:block'>
                Mỗi mốc là nửa band, số tuần là ước tính. Tới mốc nào, bạn làm
                một bài kiểm tra miễn phí ở đó.
              </p>
            ) : (
              step && (
                <div className='text-leaf'>
                  <p className='font-semibold'>
                    {stageTitle(step, nextBand)}
                    {step.themes.length > 0 &&
                      `. Chủ đề: ${step.themes.map(({ name }) => name).join(', ')}`}
                  </p>
                  <p className='hidden lg:block'>
                    {stageFocus(step.focus, level?.overall)}
                  </p>
                  <PathEncouragement path={path} />
                  {step.lastTestId && (
                    <Button asChild variant='link' className='h-11 px-0'>
                      <Link
                        href={`${route.learningPathReport}/${step.lastTestId}`}
                      >
                        Xem báo cáo chặng {step.number - 1}
                      </Link>
                    </Button>
                  )}
                </div>
              )
            )}
          </div>
          <div className='flex w-full items-center gap-2 lg:w-auto'>
            <Tabs
              value={view}
              onValueChange={(value) => setView(value as View)}
              className='flex-1'
            >
              <TabsList
                variant='segmented'
                aria-label='Chọn đoạn đường muốn xem'
              >
                <TabsTrigger value={VIEW.STEP} className='px-4'>
                  Chặng này
                </TabsTrigger>
                <TabsTrigger value={VIEW.JOURNEY} className='px-4'>
                  Cả hành trình
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button
              variant='outline'
              size='icon-touch'
              aria-label='Điều chỉnh lộ trình'
              className='lg:hidden'
              onClick={() => onAdjust()}
            >
              <SlidersHorizontal />
            </Button>
          </div>
        </div>
        {view === VIEW.STEP && step && selected && (
          <StepRoad
            step={step}
            nextBand={nextBand}
            selected={selected.number}
            onSelect={setPicked}
          />
        )}
        {view === VIEW.JOURNEY && goal && milestones.length > 0 && (
          <JourneyRoad milestones={milestones} targetBand={goal.targetBand} />
        )}
      </section>

      {/* On phones the next session is a bar that stays over the road */}
      <div className='contents lg:flex lg:flex-col lg:gap-6'>
        <div className='mx-4 mt-4 grid gap-4 empty:hidden lg:m-0 lg:gap-6'>
          <PathNotices path={path} onAdjust={onAdjust} />
        </div>
        <div className='contents items-start gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem]'>
          <div className='sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] order-last m-3 lg:static lg:order-none lg:m-0'>
            {isOther && selected?.session ? (
              <SessionCard
                key={selected.number}
                title={`${sessionName({ ...selected, order: selected.number })}, ${dayInSentence(selected.session.date)}`}
                session={selected.session}
                action={backButton}
              />
            ) : !isOther && session ? (
              <OpenSession
                key={session.id}
                title={
                  isToday
                    ? 'Buổi hôm nay'
                    : `${sessionName(session)}, ${dayInSentence(session.date)}`
                }
                session={session}
                band={level?.overall}
                testReward={step?.rewards.test ?? 0}
              />
            ) : (
              selected && (
                <section className='bg-card grid gap-3.5 rounded-xl border px-6 py-5.5'>
                  <h2 className='text-xl font-bold'>
                    {sessionName({ ...selected, order: selected.number })}
                    {selected.date && `, ${dayInSentence(selected.date)}`}
                  </h2>
                  <p className='text-[15px]'>{closedNote(selected, week)}</p>
                  {isOther && backButton}
                </section>
              )
            )}
          </div>
          <div className='mx-4 mt-4 grid gap-4 lg:m-0 lg:gap-6'>
            {repeat && <RepeatCard item={repeat} />}
            {week && <WeekCard week={week} next={nextStop} />}
            <ReviewCard items={review} />
            {goal && (
              <GoalCard
                goal={goal}
                level={level}
                onAdjust={() => onAdjust()}
                nextBand={nextBand}
                test={isQuietTest ? test : undefined}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LearningPathView() {
  const user = useRequiredUser()
  const { data, isError, refetch } = useLearningPathQuery({
    enabled: Boolean(user),
  })
  const [isAdjusting, setIsAdjusting] = useState(false)
  const [offer, setOffer] = useState<Partial<GoalDraft>>()
  const path = data?.data

  const adjust = (changes?: Partial<GoalDraft>) => {
    setOffer(changes)
    setIsAdjusting(true)
  }

  return (
    <Container
      className='flex flex-1 flex-col py-0 lg:py-7'
      contentClassName='flex flex-1 flex-col px-0 sm:px-0'
    >
      {isError && !path ? (
        <ErrorState
          title='Chưa tải được lộ trình của bạn'
          onRetry={() => void refetch()}
        />
      ) : !path || !user ? (
        <PathSkeleton />
      ) : !path.goal ? (
        <ResultMessage
          icon={<Route />}
          tone='success'
          title='Bạn chưa có lộ trình'
          description='Trả lời 5 câu hỏi ngắn, mình sẽ xếp lộ trình theo mục tiêu của bạn.'
          actions={
            <Button asChild size='xl'>
              <Link href={route.onboarding}>Làm khảo sát</Link>
            </Button>
          }
        />
      ) : (
        <>
          <PathNews
            news={path.news}
            name={givenName(user.fullName)}
            nextBand={currentMilestone(path)?.band ?? null}
            studyDays={path.goal.studyDays}
            onAdjust={adjust}
          />
          {path.starter ? (
            <StarterView
              path={path}
              starter={path.starter}
              onEnterBand={() => adjust()}
            />
          ) : (
            <ActivePath
              path={path}
              name={givenName(user.fullName)}
              onAdjust={adjust}
            />
          )}
          <GoalDialog
            isOpen={isAdjusting}
            onClose={() => setIsAdjusting(false)}
            goal={path.goal}
            level={path.level}
            offer={offer}
          />
        </>
      )}
    </Container>
  )
}
