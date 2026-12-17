'use client'

import { ScrollableTabsList } from '@/components/shared/scrollable-tabs-list'
import { Tabs, TabsTrigger } from '@/components/ui/tabs'
import AIAssistant from '@/features/practice/components/practice/ai-assistant'
import PracticeLeaderboard from '@/features/practice/components/practice/practice-leaderboard'
import { ForecastQuestionType } from '@/types'
import { cn } from 'cn'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

export type RightTab = 'ai' | 'leaderboard'

interface PracticeRightProps {
  question: ForecastQuestionType
  active: RightTab
  onActiveChange: (tab: RightTab) => void
  className?: string
}

export default function PracticeRight({
  question,
  active,
  onActiveChange,
  className,
}: PracticeRightProps) {
  const tTabs = useTranslations('practice.tabs')
  const tAI = useTranslations('practice.ai')
  const [loading, setLoading] = useState(false)
  const tabs: { key: RightTab; label: string }[] = [
    // { key: 'ai', label: tTabs('ai') },
    { key: 'leaderboard', label: tTabs('leaderboard') },
  ]
  const aiOptions = [
    { key: 'improve', label: tAI('improve') },
    { key: 'vocabulary', label: tAI('vocabulary') },
    { key: 'ideas', label: tAI('ideas') },
  ]

  async function handleOption(_key: string, _label: string) {
    setLoading(true)
  }

  return (
    <Tabs
      value={active}
      onValueChange={(val) => onActiveChange(val as RightTab)}
      className={cn('flex h-full flex-col', className)}
    >
      <ScrollableTabsList
        variant='default'
        containerClassName='hidden lg:block mb-3'
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.key}
            value={tab.key}
            className='cursor-pointer px-4 py-1.5 text-sm font-medium'
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </ScrollableTabsList>

      <div className='border-border bg-card flex flex-1 flex-col overflow-hidden rounded-xl border shadow-sm'>
        <div className='flex flex-1 flex-col overflow-hidden'>
          {active === 'ai' && (
            <AIAssistant
              options={aiOptions}
              loading={loading}
              onOption={handleOption}
            />
          )}
          {active === 'leaderboard' && (
            <PracticeLeaderboard questionId={question.questionId} />
          )}
        </div>
      </div>
    </Tabs>
  )
}
