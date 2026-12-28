'use client'

import { FilterBar, FilterSelect } from '@/components/shared/filter-bar'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { SearchSelect } from '@/components/shared/search-select'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PART2_CATEGORY_OPTIONS, PART_KIND, type PartKind } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import { useDebounce, usePermission } from '@/hooks'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import {
  QUESTION_FILTER_KEYS,
  useQuestionFilters,
} from '../../hooks/use-question-filters'
import { useThemeOptions } from '../../hooks/use-theme-options'
import {
  BANK_PICKER_LIMIT,
  CONTENT_DIFFICULTY_OPTIONS,
  CONTENT_STATUS_OPTIONS,
  PART_OPTIONS,
} from '../../question-bank.constants'
import { useTopicListQuery, useTopicQuery } from '../../question-bank.query'
import { QuestionFormDialog } from './question-form-dialog'
import { QuestionTable } from './question-table'

export function QuestionListView() {
  const { query, setPart, setTopic } = useQuestionFilters()
  const { can } = usePermission()
  const { canChoose, filterOptions } = useThemeOptions()
  const [formOpen, setFormOpen] = useState(false)

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Câu hỏi'
        description='Câu mới là bản nháp, soát xong thì kích hoạt.'
        actions={
          <HasPermission permission={PERMISSION.QUESTION.CREATE}>
            <Button size='touch' onClick={() => setFormOpen(true)}>
              <Plus />
              Thêm câu hỏi
            </Button>
          </HasPermission>
        }
      />

      <Tabs
        value={String(query.part)}
        onValueChange={(value) => setPart(Number(value) as PartKind)}
      >
        <TabsList variant='solid' className='sm:max-w-md'>
          {PART_OPTIONS.map((part) => (
            <TabsTrigger key={part.value} value={part.value}>
              {part.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <FilterBar searchPlaceholder='Tìm theo nội dung'>
        {query.part === PART_KIND.ONE && can(PERMISSION.TOPIC.LIST) && (
          <TopicFilter topicId={query.topicId} onChange={setTopic} />
        )}
        {query.part === PART_KIND.TWO && (
          <>
            <FilterSelect
              param='category'
              label='Loại'
              allLabel='Mọi loại'
              options={Object.values(PART2_CATEGORY_OPTIONS)}
            />
            <FilterSelect
              param='difficulty'
              label='Độ khó'
              allLabel='Mọi độ khó'
              options={CONTENT_DIFFICULTY_OPTIONS}
            />
            {canChoose && (
              <FilterSelect
                param='themeId'
                label='Chủ đề lớn'
                allLabel='Mọi chủ đề lớn'
                options={filterOptions}
              />
            )}
          </>
        )}
        <FilterSelect
          param='status'
          label='Trạng thái'
          allLabel='Mọi trạng thái'
          options={CONTENT_STATUS_OPTIONS}
        />
      </FilterBar>

      <QuestionTable
        query={query}
        filterKeys={QUESTION_FILTER_KEYS}
        noun={query.part === PART_KIND.TWO ? 'cue card' : 'câu hỏi'}
        emptyDescription='Thêm từng câu hoặc nhập nhiều câu từ JSON.'
      />

      <QuestionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        part={query.part}
      />
    </div>
  )
}

interface TopicFilterProps {
  topicId?: string
  onChange: (topicId: string | null) => void
}

/** There can be hundreds of topics, so this filter is searched, not listed. */
function TopicFilter({ topicId, onChange }: TopicFilterProps) {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)
  const { data, isLoading } = useTopicListQuery({
    search: debouncedSearch || undefined,
    limit: BANK_PICKER_LIMIT,
  })
  const selected = useTopicQuery(topicId ?? '', Boolean(topicId))

  return (
    <SearchSelect
      id='filter-topic'
      value={topicId}
      selectedLabel={topicId && (selected.data?.data.name ?? 'Chủ đề đã chọn')}
      onClear={() => onChange(null)}
      clearLabel='Bỏ lọc chủ đề'
      options={(data?.data ?? []).map(({ id, name }) => ({ id, label: name }))}
      search={search}
      onSearchChange={setSearch}
      onSelect={(option) => onChange(option.id)}
      isLoading={isLoading}
      placeholder='Mọi chủ đề'
      emptyText='Không tìm thấy chủ đề.'
    />
  )
}
