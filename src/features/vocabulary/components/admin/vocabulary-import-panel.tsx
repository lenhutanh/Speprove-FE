'use client'

import { ImportJsonPanel } from '@/components/shared/import-json-panel'
import { Badge } from '@/components/ui/badge'
import { VOCABULARY_LIMITS } from '../../vocabulary.constants'
import { useImportWordsMutation } from '../../vocabulary.query'
import { importWordsSchema } from '../../vocabulary.schema'

const MAX_BYTES = 256 * 1024

const SAMPLE = JSON.stringify(
  [
    {
      text: 'schedule',
      type: 'NOUN',
      cefr: 'B1',
      meaningVi: 'lịch trình',
      example: 'My schedule is full this week.',
      ipaUs: '/ˈskedʒ.uːl/',
      ipaUk: '/ˈʃedʒ.uːl/',
    },
  ],
  null,
  2,
)

export function VocabularyImportPanel({
  questionId,
  onClose,
}: {
  questionId?: string
  onClose: () => void
}) {
  const importMutation = useImportWordsMutation()

  return (
    <ImportJsonPanel
      onClose={onClose}
      sample={SAMPLE}
      submitLabel='Nhập từ vựng'
      maxBytes={MAX_BYTES}
      schema={importWordsSchema}
      summarize={(words) => (
        <Badge variant='secondary'>
          {words.length} từ (tối đa {VOCABULARY_LIMITS.IMPORT_MAX})
        </Badge>
      )}
      onSubmit={async (words) => {
        const { created, linked, skipped } = (
          await importMutation.mutateAsync({ questionId, words })
        ).data
        return questionId
          ? `Đã tạo ${created} từ mới, gắn ${linked} từ vào câu hỏi, bỏ qua ${skipped} từ đã gắn.`
          : `Đã tạo ${created} từ mới, bỏ qua ${skipped} từ đã có trong kho.`
      }}
    />
  )
}
