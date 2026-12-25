'use client'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { HasPermission } from '@/components/shared/has-permission'
import { PageHeader } from '@/components/shared/page-header'
import { RowActions } from '@/components/shared/row-actions'
import { RowLink } from '@/components/shared/row-link'
import { StatusBadge, ToneBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { CONTENT_DIFFICULTY, CONTENT_STATUS, PART_KIND } from '@/constants'
import { PERMISSION } from '@/constants/permission'
import route from '@/routes'
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Layers,
  Pencil,
  Plus,
} from 'lucide-react'
import { useState } from 'react'
import { useThemeActions } from '../../hooks/use-theme-actions'
import {
  CONTENT_DIFFICULTY_LABEL,
  NO_THEME,
} from '../../question-bank.constants'
import { useThemeOverviewQuery } from '../../question-bank.query'
import type {
  DifficultyCounts,
  ThemeOverview,
  ThemeType,
} from '../../question-bank.type'
import { ThemeFormDialog } from './theme-form-dialog'

export function ThemeListView() {
  const { data, isLoading, isError, refetch } = useThemeOverviewQuery()
  const overview = data?.data
  const themes = overview?.themes ?? []
  const { toggleStatus, move, isMoving, confirmProps } = useThemeActions(themes)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ThemeType | null>(null)

  const openForm = (theme: ThemeType | null) => {
    setEditing(theme)
    setFormOpen(true)
  }

  const columns: DataTableColumn<ThemeType>[] = [
    {
      id: 'name',
      header: 'Chủ đề lớn',
      cell: ({ name, slug }, index) => (
        <div className='flex gap-3'>
          <span className='text-muted-foreground w-5 shrink-0 text-right tabular-nums'>
            {index + 1}
          </span>
          <div className='min-w-0'>
            <p className='break-words'>{name}</p>
            <p className='text-muted-foreground text-sm font-normal break-all'>
              {slug}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'part1',
      header: 'Câu Part 1',
      wideOnly: true,
      cell: ({ counts }) => <Counts value={counts.part1} />,
    },
    {
      id: 'cueCards',
      header: 'Cue card',
      wideOnly: true,
      cell: ({ counts }) => <Counts value={counts.cueCards} />,
    },
    {
      id: 'part3',
      header: 'Câu Part 3',
      wideOnly: true,
      cell: ({ counts }) => <Counts value={counts.part3} />,
    },
    {
      id: 'status',
      header: 'Trạng thái',
      cell: (theme) => (
        <ThemeStatus theme={theme} isCounted={Boolean(overview?.forecastId)} />
      ),
    },
    {
      id: 'actions',
      header: <span className='sr-only'>Thao tác</span>,
      cell: (theme, index) => {
        const isActive = theme.status === CONTENT_STATUS.ACTIVE
        const permission = PERMISSION.THEME.UPDATE
        return (
          <RowActions
            ariaLabel={`Tùy chọn của ${theme.name}`}
            items={[
              {
                label: 'Đổi tên',
                icon: Pencil,
                permission,
                onClick: () => openForm(theme),
              },
              {
                label: 'Chuyển lên',
                icon: ArrowUp,
                permission,
                hidden: index === 0,
                disabled: isMoving,
                onClick: () => move(index, -1),
              },
              {
                label: 'Chuyển xuống',
                icon: ArrowDown,
                permission,
                hidden: index === themes.length - 1,
                disabled: isMoving,
                onClick: () => move(index, 1),
              },
              {
                label: isActive ? 'Ẩn' : 'Hiện lại',
                icon: isActive ? EyeOff : Eye,
                permission,
                onClick: () => toggleStatus(theme),
              },
            ]}
          />
        )
      },
    },
  ]

  return (
    <div className='min-w-0 space-y-5'>
      <PageHeader
        title='Chủ đề lớn'
        description='Lộ trình học lần lượt từ trên xuống, giống nhau cho mọi người. Thứ tự mới áp dụng từ chặng sau của mỗi người.'
        actions={
          <HasPermission permission={PERMISSION.THEME.CREATE}>
            <Button size='touch' onClick={() => openForm(null)}>
              <Plus />
              Thêm chủ đề lớn
            </Button>
          </HasPermission>
        }
      />

      {overview && <OverviewNote overview={overview} />}

      <DataTable
        columns={columns}
        data={themes}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        noun='chủ đề lớn'
        emptyIcon={<Layers />}
        emptyDescription='Thêm chủ đề lớn để nhóm chủ đề Part 1 và cue card.'
      />

      <ThemeFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        theme={editing}
      />
      <ConfirmDialog {...confirmProps} />
    </div>
  )
}

/** What the counts mean, and the content that no theme holds yet. */
function OverviewNote({
  overview: { forecastId, withoutTheme },
}: {
  overview: ThemeOverview
}) {
  if (!forecastId) {
    return (
      <p className='text-muted-foreground text-[15px]'>
        Chưa có bộ đề nào được xuất bản nên chưa đếm được câu hỏi.
      </p>
    )
  }

  const links = [
    {
      count: withoutTheme.topics,
      noun: 'chủ đề',
      href: `${route.adminTopics}?themeId=${NO_THEME}`,
    },
    {
      count: withoutTheme.cueCards,
      noun: 'cue card',
      href: `${route.adminQuestions}?part=${PART_KIND.TWO}&themeId=${NO_THEME}`,
    },
  ].filter(({ count }) => count > 0)

  return (
    <div className='text-muted-foreground space-y-1 text-[15px]'>
      <p>
        Số câu tính theo bộ đề đang mở. &quot;Đủ câu&quot; là đủ cho một chặng 3
        ngày học, mỗi ngày 30 phút.
      </p>
      {links.length > 0 && (
        <p>
          Trong bộ đề này còn{' '}
          {links.map(({ count, noun, href }, index) => (
            <span key={noun}>
              {index > 0 && ' và '}
              <RowLink href={href}>{`${count} ${noun}`}</RowLink>
            </span>
          ))}{' '}
          chưa có chủ đề lớn.
        </p>
      )}
    </div>
  )
}

function Counts({ value }: { value: DifficultyCounts }) {
  const levels = Object.values(CONTENT_DIFFICULTY).filter(
    (level) => value[level] > 0,
  )
  const total = levels.reduce((sum, level) => sum + value[level], 0)

  return (
    <>
      <p className='tabular-nums'>{total}</p>
      {total > 0 && (
        <p className='text-muted-foreground text-sm'>
          {levels
            .map(
              (level) =>
                `${value[level]} ${CONTENT_DIFFICULTY_LABEL[level].toLowerCase()}`,
            )
            .join(', ')}
        </p>
      )}
    </>
  )
}

function ThemeStatus({
  theme: { status, isEnough },
  isCounted,
}: {
  theme: ThemeType
  isCounted: boolean
}) {
  if (status !== CONTENT_STATUS.ACTIVE) {
    return <StatusBadge status={status} label='Đang ẩn' />
  }
  if (!isCounted) return <StatusBadge status={status} label='Đang hiện' />
  return (
    <ToneBadge tone={isEnough ? 'good' : 'waiting'}>
      {isEnough ? 'Đủ câu' : 'Thiếu câu'}
    </ToneBadge>
  )
}
