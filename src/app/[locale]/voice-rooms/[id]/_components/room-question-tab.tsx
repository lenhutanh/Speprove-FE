'use client'

import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  PART2_CATEGORY_OPTIONS,
  PART_GROUP,
  VOICE_ROOM_POLICY,
} from '@/constants'
import { useForecastListQuery } from '@/queries'
import {
  usePinQuestionMutation,
  useUnpinQuestionMutation,
} from '@/queries/voice-room.query'
import { PinnedQuestion, VoiceRoomItem } from '@/types'
import { getOptionLabel } from '@/utils'
import React, { useState } from 'react'
import { toast } from 'sonner'
import { Part1TabView } from './part1-tab-view'
import { Part23TabView } from './part23-tab-view'
import { PinnedQuestionBanner } from './pinned-question-banner'

interface RoomQuestionTabProps {
  room: VoiceRoomItem
  isHost: boolean
  pinnedQuestion: PinnedQuestion | null
  onLocalPinAction?: () => void
}

export const RoomQuestionTab: React.FC<RoomQuestionTabProps> = ({
  room,
  isHost,
  pinnedQuestion,
  onLocalPinAction,
}) => {
  const canPin = isHost || room.questionPinPolicy === VOICE_ROOM_POLICY.ALL

  const { mutateAsync: pinQuestionMutation, isPending: isPinning } =
    usePinQuestionMutation()
  const { mutateAsync: unpinQuestionMutation, isPending: isUnpinning } =
    useUnpinQuestionMutation()

  const [partGroup, setPartGroup] = useState<string>(PART_GROUP.PART1)
  const [targetTopicName, setTargetTopicName] = useState<string | null>(null)
  const [targetCueCard, setTargetCueCard] = useState<{
    category?: string
    questionId?: string
    parentContent?: string
  } | null>(null)
  const [targetQuestionId, setTargetQuestionId] = useState<string | null>(null)

  const { data: forecastListData, isLoading: isForecastListLoading } =
    useForecastListQuery({
      enabled: true,
      params: { page: 1, limit: 10, sortOrder: 'desc' },
    })
  const forecasts = forecastListData?.data ?? []
  const activeForecast = forecasts.find((f) => f.isActive) || forecasts[0]
  const forecastId = activeForecast?.id

  const handleTogglePin = async (qId: string) => {
    if (!canPin) {
      toast.info('Chỉ chủ phòng mới có quyền ghim câu hỏi')
      return
    }

    if (pinnedQuestion?.questionId === qId) {
      try {
        onLocalPinAction?.()
        await unpinQuestionMutation(room.id)
        toast.success('Đã bỏ ghim câu hỏi')
      } catch (err: any) {
        toast.error(err?.message || 'Không thể bỏ ghim lúc này')
      }
      return
    }

    try {
      onLocalPinAction?.()
      await pinQuestionMutation({
        id: room.id,
        payload: {
          questionId: qId,
        },
      })
      toast.success('Đã ghim câu hỏi')
    } catch (err: any) {
      toast.error(err?.message || 'Không thể ghim câu hỏi')
    }
  }

  const handleUnpin = async () => {
    if (!canPin) return
    try {
      onLocalPinAction?.()
      await unpinQuestionMutation(room.id)
      toast.success('Đã bỏ ghim câu hỏi')
    } catch (err: any) {
      toast.error(err?.message || 'Không thể bỏ ghim lúc này')
    }
  }

  const handleNavigateToPinnedDetail = () => {
    if (!pinnedQuestion) return

    setTargetQuestionId(pinnedQuestion.questionId)

    if (pinnedQuestion.part === 1) {
      setPartGroup(PART_GROUP.PART1)
      if (pinnedQuestion.topicName) {
        setTargetTopicName(pinnedQuestion.topicName)
      }
    } else {
      setPartGroup(PART_GROUP.PART23)
      setTargetCueCard({
        category: pinnedQuestion.category || undefined,
        questionId: pinnedQuestion.questionId,
        parentContent: pinnedQuestion.parentContent || undefined,
      })
    }
  }

  if (isForecastListLoading) {
    return (
      <div className='space-y-3 p-4'>
        <Skeleton className='h-8 w-full rounded-lg' />
        <Skeleton className='h-9 w-full rounded-lg' />
        <Skeleton className='h-16 w-full rounded-xl' />
        <Skeleton className='h-16 w-full rounded-xl' />
      </div>
    )
  }

  if (!forecastId) {
    return (
      <div className='text-muted-foreground p-6 text-center text-xs'>
        Không tìm thấy bộ đề dự đoán (Forecast) nào.
      </div>
    )
  }

  return (
    <div className='flex h-full flex-col overflow-hidden'>
      <div className='shrink-0 px-3 pt-2 pb-1.5'>
        <Tabs value={partGroup} onValueChange={setPartGroup} className='w-full'>
          <TabsList className='grid h-9 w-full grid-cols-2'>
            <TabsTrigger
              value={PART_GROUP.PART1}
              className='cursor-pointer text-xs font-medium sm:text-sm'
            >
              Part 1
            </TabsTrigger>
            <TabsTrigger
              value={PART_GROUP.PART23}
              className='cursor-pointer text-xs font-medium sm:text-sm'
            >
              Part 2 & 3
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className='flex-1 space-y-2.5 overflow-y-auto px-3 py-2'>
        {pinnedQuestion && (
          <PinnedQuestionBanner
            pinnedQuestion={pinnedQuestion}
            canPin={canPin}
            onUnpin={handleUnpin}
            isUnpinPending={isUnpinning}
            contextLabel={
              pinnedQuestion.topicName ||
              pinnedQuestion.parentContent ||
              getOptionLabel(PART2_CATEGORY_OPTIONS, pinnedQuestion.category) ||
              undefined
            }
            onNavigateToDetail={handleNavigateToPinnedDetail}
          />
        )}

        {partGroup === PART_GROUP.PART1 && (
          <Part1TabView
            forecastId={forecastId}
            canPin={canPin}
            pinnedQuestion={pinnedQuestion}
            onTogglePin={handleTogglePin}
            isPinPending={isPinning}
            isUnpinPending={isUnpinning}
            targetTopicName={targetTopicName}
            onClearTargetTopic={() => setTargetTopicName(null)}
            targetQuestionId={targetQuestionId}
            onClearTargetQuestion={() => setTargetQuestionId(null)}
          />
        )}

        {partGroup === PART_GROUP.PART23 && (
          <Part23TabView
            forecastId={forecastId}
            canPin={canPin}
            pinnedQuestion={pinnedQuestion}
            onTogglePin={handleTogglePin}
            isPinPending={isPinning}
            isUnpinPending={isUnpinning}
            targetCueCard={targetCueCard}
            onClearTargetCueCard={() => setTargetCueCard(null)}
            targetQuestionId={targetQuestionId}
            onClearTargetQuestion={() => setTargetQuestionId(null)}
          />
        )}
      </div>
    </div>
  )
}
