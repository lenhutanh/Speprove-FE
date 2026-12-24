import { ErrorState } from '@/components/shared/error-state'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Skeleton } from '@/components/ui/skeleton'
import { PART_GROUP, type Part2Category } from '@/constants'
import {
  CategorySelect,
  PartTabs,
} from '@/features/forecast/components/question-filters'
import { CUE_CARD_CATEGORY_LABELS } from '@/features/forecast/forecast.constants'
import { useForecasts } from '@/features/forecast/use-forecasts'
import {
  matchesUnit,
  useSetUnits,
  type SetUnit,
} from '@/features/forecast/use-set-units'
import { useUnitQuestions } from '@/features/forecast/use-unit-questions'
import { Pin, PinOff, Search } from 'lucide-react'
import { useState } from 'react'
import type { PinnedQuestion } from '../../voice-room.type'

interface PickerProps {
  pinned?: PinnedQuestion | null
  isPending: boolean
  /** Null takes the pin away */
  onPin: (questionId: string | null) => void
}

/** Chooses from the newest question set, laid out like the set itself. */
export function QuestionPicker(props: PickerProps) {
  const { isLoaded, latest, isError, refetch } = useForecasts()

  if (latest) return <UnitPicker forecastId={latest.id} {...props} />
  if (isLoaded) {
    return (
      <p className='text-muted-foreground py-6 text-center'>
        Chưa có bộ đề nào để chọn câu.
      </p>
    )
  }
  return isError ? (
    <ErrorState title='Chưa tải được bộ đề' onRetry={() => void refetch()} />
  ) : (
    <Skeleton className='h-72 rounded-xl' />
  )
}

function UnitPicker({
  forecastId,
  pinned,
  ...pinning
}: PickerProps & { forecastId: string }) {
  const [isCueCard, setIsCueCard] = useState((pinned?.part ?? 1) > 1)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<Part2Category>()
  const { units, isError, refetch } = useSetUnits(forecastId, isCueCard)
  const shown = units?.filter((unit) => matchesUnit(unit, search, category))

  return (
    <div className='space-y-4'>
      <PartTabs
        isCueCard={isCueCard}
        onChange={(part) => {
          setIsCueCard(part === PART_GROUP.PART2)
          setSearch('')
          setCategory(undefined)
        }}
      />
      <div className='flex flex-wrap gap-3'>
        <InputGroup className='h-12 min-w-40 flex-1 rounded-xl'>
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            type='search'
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={isCueCard ? 'Tìm cue card' : 'Tìm chủ đề'}
            aria-label={isCueCard ? 'Tìm cue card' : 'Tìm chủ đề'}
            className='text-base md:text-base'
          />
        </InputGroup>
        {isCueCard && (
          <CategorySelect value={category} onChange={setCategory} />
        )}
      </div>
      {isError ? (
        <ErrorState
          title='Chưa tải được câu hỏi'
          onRetry={() => void refetch()}
        />
      ) : !shown ? (
        <Skeleton className='h-72 rounded-xl' />
      ) : shown.length === 0 ? (
        <p className='text-muted-foreground py-6 text-center'>
          Không có {isCueCard ? 'cue card' : 'chủ đề'} nào khớp.
        </p>
      ) : (
        <Accordion type='single' collapsible className='border-y'>
          {shown.map((unit) => (
            <AccordionItem key={unit.id} value={unit.id}>
              <AccordionTrigger className='items-center text-base hover:no-underline'>
                <span className='min-w-0'>
                  <span lang='en' className='block font-semibold'>
                    {unit.name}
                  </span>
                  <UnitNote unit={unit} pinned={pinned} />
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <UnitQuestions
                  forecastId={forecastId}
                  unit={unit}
                  pinned={pinned}
                  {...pinning}
                />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  )
}

function UnitNote({
  unit: { name, unitId, cueCard },
  pinned,
}: {
  unit: SetUnit
  pinned?: PinnedQuestion | null
}) {
  const hasPin = cueCard
    ? pinned?.questionId === unitId || pinned?.parentContent === name
    : pinned?.topicName === name

  if (hasPin) {
    return (
      <span className='text-mint-foreground block text-sm font-semibold'>
        Có câu đang ghim
      </span>
    )
  }
  return cueCard ? (
    <span className='text-muted-foreground block text-sm font-normal'>
      {CUE_CARD_CATEGORY_LABELS[cueCard.category as Part2Category]}
    </span>
  ) : null
}

function UnitQuestions({
  forecastId,
  unit: { id, unitId, name, cueCard },
  pinned,
  isPending,
  onPin,
}: PickerProps & { forecastId: string; unit: SetUnit }) {
  const { data, isError, refetch } = useUnitQuestions({
    forecastId,
    ...(cueCard ? { cueCardId: unitId } : { topicLinkId: id }),
  })
  const questions = data?.data.map(({ questionId, content }) => ({
    questionId,
    content,
  }))

  if (isError) {
    return (
      <ErrorState
        title='Chưa tải được câu hỏi'
        onRetry={() => void refetch()}
      />
    )
  }
  if (!questions) return <Skeleton className='h-24 rounded-xl' />

  const rows = cueCard
    ? [
        {
          questionId: unitId,
          content: name,
          label: 'Nói theo cue card này',
        },
        ...questions,
      ]
    : questions

  return (
    <ul className='space-y-1'>
      {rows.map(({ questionId, content, ...row }) => {
        const isPinned = pinned?.questionId === questionId
        const label = 'label' in row ? row.label : undefined

        return (
          <li key={questionId} className='flex items-center gap-3'>
            <span
              lang={label ? undefined : 'en'}
              className='min-w-0 flex-1 text-[15px]'
            >
              {label ?? content}
            </span>
            <Button
              variant={isPinned ? 'outline' : 'soft'}
              size='touch'
              disabled={isPending}
              aria-label={`${isPinned ? 'Bỏ ghim' : 'Ghim'}: ${content}`}
              onClick={() => onPin(isPinned ? null : questionId)}
              className='px-3.5 text-[15px]'
            >
              {isPinned ? <PinOff /> : <Pin />}
              {isPinned ? 'Bỏ ghim' : 'Ghim'}
            </Button>
          </li>
        )
      })}
    </ul>
  )
}
