'use client'

import { DetailState } from '@/components/shared/detail-state'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PART2_CATEGORY_OPTIONS, PART_KIND } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import {
  AddWordButton,
  QuestionWordTable,
} from '@/features/vocabulary/components/admin/question-words'
import { usePermission, useQueryParams } from '@/hooks'
import route from '@/routes'
import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useQuestionFilters } from '../../hooks/use-question-filters'
import { useQuestionQuery } from '../../question-bank.query'
import type { QuestionType } from '../../question-bank.type'
import { ActivateDraftsButton } from './activate-drafts-button'
import { DifficultyBadge } from './difficulty-badge'
import { QuestionFormDialog } from './question-form-dialog'
import { QuestionTable } from './question-table'

const BACK = {
  href: `${route.adminQuestions}?part=${PART_KIND.TWO}`,
  label: 'Mọi cue card',
}

const TAB = { PART3: 'part3', WORDS: 'words' } as const

export function CueCardDetailView({ questionId }: { questionId: string }) {
  const { data, isLoading } = useQuestionQuery(questionId)
  const { can } = usePermission()
  const { paramsObj, setQueryParams } = useQueryParams()
  const { query } = useQuestionFilters()
  const [editOpen, setEditOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)

  const card = data?.data
  if (card?.part !== PART_KIND.TWO) {
    return <DetailState isLoading={isLoading} noun='cue card' back={BACK} />
  }

  const canSeeWords = can(PERMISSION.VOCABULARY.LIST)
  const isWords = canSeeWords && paramsObj.tab === TAB.WORDS
  const scope = { part: PART_KIND.THREE, parentId: card.id }

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title={card.content}
        description='Cue card Part 2.'
        back={BACK}
        actions={
          <>
            <ActivateDraftsButton scope={scope} parentName='cue card này' />
            <HasPermission permission={PERMISSION.QUESTION.UPDATE}>
              <Button
                variant='outline'
                size='touch'
                onClick={() => setEditOpen(true)}
              >
                <Pencil />
                Sửa cue card
              </Button>
            </HasPermission>
          </>
        }
      />

      <CueCardFacts card={card} />

      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Tabs
          value={isWords ? TAB.WORDS : TAB.PART3}
          onValueChange={(tab) =>
            setQueryParams(
              { tab: tab === TAB.WORDS ? tab : null },
              { replace: true },
            )
          }
          className='min-w-0 flex-[1_1_16rem] sm:max-w-xs'
        >
          <TabsList variant='solid'>
            <TabsTrigger value={TAB.PART3}>Câu Part 3</TabsTrigger>
            {canSeeWords && (
              <TabsTrigger value={TAB.WORDS}>Từ vựng</TabsTrigger>
            )}
          </TabsList>
        </Tabs>
        {isWords ? (
          <AddWordButton question={card} variant='outline' />
        ) : (
          <HasPermission permission={PERMISSION.QUESTION.CREATE}>
            <Button
              variant='outline'
              size='touch'
              onClick={() => setAddOpen(true)}
            >
              <Plus />
              Thêm câu Part 3
            </Button>
          </HasPermission>
        )}
      </div>

      {isWords ? (
        <QuestionWordTable question={card} />
      ) : (
        <QuestionTable
          query={{ ...scope, page: query.page, limit: query.limit }}
          hideParent
          noun='câu Part 3'
          emptyDescription='Thêm từng câu hoặc nhập nhiều câu từ JSON.'
        />
      )}

      <QuestionFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        part={PART_KIND.TWO}
        question={card}
      />
      <QuestionFormDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        part={PART_KIND.THREE}
        parent={{ id: card.id, label: card.content }}
      />
    </div>
  )
}

function CueCardFacts({ card }: { card: QuestionType }) {
  return (
    <div className='border-border bg-card flex flex-wrap gap-x-14 gap-y-4 rounded-xl border p-5 text-[15px]'>
      <dl className='grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2.5 self-start'>
        {card.category && (
          <>
            <dt className='text-muted-foreground'>Loại</dt>
            <dd>{PART2_CATEGORY_OPTIONS[card.category].label}</dd>
          </>
        )}
        {card.difficulty && (
          <>
            <dt className='text-muted-foreground'>Độ khó</dt>
            <dd>
              <DifficultyBadge value={card.difficulty} />
            </dd>
          </>
        )}
        <dt className='text-muted-foreground'>Trạng thái</dt>
        <dd>
          <StatusBadge status={card.status} />
        </dd>
      </dl>
      {Boolean(card.bulletPoints?.length) && (
        <div className='min-w-0 flex-[1_1_16rem]'>
          <p className='text-muted-foreground'>Gợi ý trên thẻ</p>
          <ul className='mt-1.5 list-disc space-y-1 pl-5'>
            {card.bulletPoints?.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
