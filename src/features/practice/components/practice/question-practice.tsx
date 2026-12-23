'use client'

import { Container } from '@/components/layout'
import { Breadcrumb } from '@/components/layout/breadcrumb'
import { ScrollableTabsList } from '@/components/shared/scrollable-tabs-list'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsTrigger } from '@/components/ui/tabs'
import { HEADER_HEIGHT, PART2_CATEGORY_OPTIONS, PART_GROUP } from '@/constants'
import PathTaskBar from '@/features/learning-path/components/practice/path-task-bar'
import { FROM_PATH } from '@/features/learning-path/learning-path.constants'
import { learningPathKeys } from '@/features/learning-path/learning-path.query'
import PracticeBottomBar from '@/features/practice/components/practice/practice-bottom-bar'
import PracticeLeft, {
  LeftTab,
} from '@/features/practice/components/practice/practice-left'
import PracticeRight from '@/features/practice/components/practice/practice-right'
import { useForecastQuestionQuery, useGetQuestionAudioQuery } from '@/queries'
import route from '@/routes'
import { useAppPreference } from '@/store'
import { getOptionLabel, toSlug } from '@/utils'
import { useQueryClient } from '@tanstack/react-query'
import { cn } from 'cn'
import { useTranslations } from 'next-intl'
import { notFound, useParams, useSearchParams } from 'next/navigation'
import { useState } from 'react'

type MobileTab = LeftTab | 'ai' | 'leaderboard'

export default function QuestionPractice() {
  const { questionId } = useParams<{ questionId: string }>()
  const searchParams = useSearchParams()
  const isFromPath = searchParams.get('from') === FROM_PATH

  return (
    <Practice
      // Two tasks of a session can have the same question
      key={`${questionId}-${searchParams.get('task')}`}
      questionId={questionId}
      isFromPath={isFromPath}
      initialTab={
        searchParams.get('tab') === 'vocabulary' ? 'vocabulary' : 'question'
      }
    />
  )
}

interface PracticeProps {
  questionId: string
  isFromPath: boolean
  initialTab: LeftTab
}

function Practice({ questionId, isFromPath, initialTab }: PracticeProps) {
  const { voiceId } = useAppPreference()
  const tTabs = useTranslations('practice.tabs')
  const [leftTab, setLeftTab] = useState<LeftTab>(initialTab)
  const [rightTab, setRightTab] = useState<'ai' | 'leaderboard'>('leaderboard')
  const [mobileTab, setMobileTab] = useState<MobileTab>(initialTab)
  const [historyRefreshSignal, setHistoryRefreshSignal] = useState(0)
  const queryClient = useQueryClient()

  const handleMobileTabChange = (tab: MobileTab) => {
    setMobileTab(tab)
    if (tab === 'question' || tab === 'vocabulary' || tab === 'history') {
      setLeftTab(tab)
    } else {
      setRightTab(tab)
    }
  }

  const handleLeftTabChange = (tab: LeftTab) => {
    setLeftTab(tab)
    setMobileTab(tab)
  }

  const handleRightTabChange = (tab: 'ai' | 'leaderboard') => {
    setRightTab(tab)
    setMobileTab(tab)
  }

  const questionQuery = useForecastQuestionQuery(questionId)
  const question = questionQuery.data?.data
  const questionAudioQuery = useGetQuestionAudioQuery(
    question?.questionId,
    voiceId ?? undefined,
  )
  const questionAudioUrl = questionAudioQuery.data?.data.audioUrl

  if (questionQuery.isLoading) return <PracticeSkeleton />
  if (questionQuery.isError || !question) notFound()

  const resolvedForecastSlug = `${question.forecast.slug}.${question.forecast.id}`
  const topic = question.forecastTopic?.topic
  const cueCard =
    question.part === 2
      ? {
          id: question.id,
          content: question.content,
          category: question.category,
        }
      : question.part === 3 && question.parent?.id
        ? { ...question.parent, id: question.parent.id }
        : undefined
  const forecastHref = `${route.forecast}/${resolvedForecastSlug}`
  const contextItem =
    question.part === 1
      ? {
          label: `Part ${question.part} - ${topic!.name}`,
          href: `${route.forecast}/${resolvedForecastSlug}/${topic!.slug}.${question.forecastTopic!.id}`,
        }
      : {
          label: `Part 2 & 3 - ${getOptionLabel(PART2_CATEGORY_OPTIONS, cueCard?.category)}`,
          href: cueCard
            ? `${forecastHref}/cue-card/${toSlug(cueCard.content)}.${cueCard.id}`
            : `${forecastHref}?part=${PART_GROUP.PART2}`,
        }

  const breadcrumbItems = [
    { label: 'Forecast', href: route.forecast },
    {
      label: question.forecast.name,
      href: forecastHref,
    },
    contextItem,
    { label: question.content },
  ]

  const handleAttemptCreated = () => {
    setLeftTab('history')
    setMobileTab('history')
    setHistoryRefreshSignal((signal) => signal + 1)
    void queryClient.invalidateQueries({ queryKey: learningPathKeys.mine() })
  }

  const mobileTabs = [
    { key: 'question', label: tTabs('question') },
    { key: 'vocabulary', label: tTabs('vocabulary') },
    { key: 'history', label: tTabs('history') },
    // { key: 'ai', label: tTabs('ai') },
    { key: 'leaderboard', label: tTabs('leaderboard') },
  ]

  return (
    <Container
      className='flex flex-col overflow-hidden'
      contentClassName='flex flex-1 flex-col overflow-hidden'
      style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}
    >
      {isFromPath ? <PathTaskBar /> : <Breadcrumb items={breadcrumbItems} />}

      {/* Mobile Tab Selector */}
      <Tabs
        value={mobileTab}
        onValueChange={(val) => handleMobileTabChange(val as MobileTab)}
        className='mb-3 block flex-shrink-0 lg:hidden'
      >
        <ScrollableTabsList variant='default' containerClassName='w-full'>
          {mobileTabs.map((tab) => (
            <TabsTrigger
              key={tab.key}
              value={tab.key}
              className='cursor-pointer px-4 py-1.5 text-sm font-medium'
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </ScrollableTabsList>
      </Tabs>

      <div className='flex flex-1 flex-col gap-2 overflow-hidden lg:flex-row'>
        <PracticeLeft
          question={question}
          audioUrl={questionAudioUrl}
          isAudioLoading={questionAudioQuery.isLoading}
          active={leftTab}
          onActiveChange={handleLeftTabChange}
          refreshSignal={historyRefreshSignal}
          className={cn(
            'flex h-full w-full flex-col lg:w-[60%]',
            ['question', 'vocabulary', 'history'].includes(mobileTab)
              ? 'flex'
              : 'hidden lg:flex',
          )}
        />
        <PracticeRight
          question={question}
          active={rightTab}
          onActiveChange={handleRightTabChange}
          className={cn(
            'flex h-full w-full flex-col lg:flex-1',
            ['ai', 'leaderboard'].includes(mobileTab)
              ? 'flex'
              : 'hidden lg:flex',
          )}
        />
      </div>

      <PracticeBottomBar
        key={questionId}
        forecastId={question.forecast.id}
        forecastSlug={resolvedForecastSlug}
        questionId={question.questionId}
        part={question.part}
        prev={isFromPath ? undefined : question.prev!}
        next={isFromPath ? undefined : question.next!}
        onAttemptCreated={handleAttemptCreated}
      />
    </Container>
  )
}

function PracticeSkeleton() {
  return (
    <Container
      className='flex flex-col overflow-hidden'
      contentClassName='flex flex-1 flex-col overflow-hidden'
      style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}
    >
      <div className='flex flex-1 flex-col gap-2 overflow-hidden'>
        <Skeleton className='h-8 w-2/3 rounded-lg' />
        <div className='flex flex-1 gap-2 overflow-hidden'>
          <div className='flex w-[60%] flex-col gap-2'>
            <Skeleton className='h-9 rounded-xl' />
            <Skeleton className='h-full rounded-xl' />
          </div>
          <div className='flex flex-1 flex-col gap-2'>
            <Skeleton className='h-9 rounded-xl' />
            <Skeleton className='h-full rounded-xl' />
          </div>
        </div>
        <Skeleton className='h-16 rounded-xl' />
      </div>
    </Container>
  )
}
