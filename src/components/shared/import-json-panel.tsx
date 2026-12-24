'use client'

import { FormNote, FormSubmit } from '@/components/shared/form-dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { describeFailure } from '@/utils/failure-text.util'
import { CircleCheck, FileUp } from 'lucide-react'
import { useId, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import type { ZodType } from 'zod'

interface ImportJsonPanelProps<T> {
  onClose: () => void
  sample: string
  maxBytes: number
  schema: ZodType<T>
  /** What the text holds, such as "3 chủ đề, tối đa 100" */
  summarize: (data: T) => string
  /** The button, once the text is valid and before that */
  submitLabel: (data?: T) => string
  /** What happens to an item that is already there */
  note?: string
  /** Why nothing can be sent yet */
  disabledReason?: string
  /** What to say when the import fails, by error code */
  failureByCode?: Record<string, string>
  onSubmit: (data: T) => Promise<string>
}

const formatPath = (path: PropertyKey[]) =>
  path
    .map((segment) =>
      typeof segment === 'number' ? `mục ${segment + 1}` : String(segment),
    )
    .join(' › ')

const formatBytes = (bytes: number) => `${Math.round(bytes / 1024)} KB`

export function ImportJsonPanel<T>({
  onClose,
  sample,
  maxBytes,
  schema,
  summarize,
  submitLabel,
  note,
  disabledReason,
  failureByCode,
  onSubmit,
}: ImportJsonPanelProps<T>) {
  const fieldId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [rawJson, setRawJson] = useState('')
  const [fileError, setFileError] = useState<string>()
  const [report, setReport] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const parsed = useMemo<{ data?: T; error?: string }>(() => {
    if (!rawJson.trim()) return {}
    if (rawJson.length > maxBytes) {
      return {
        error: `Nội dung quá lớn (tối đa ${formatBytes(maxBytes)}). Hãy chia nhỏ danh sách.`,
      }
    }
    let json: unknown
    try {
      json = JSON.parse(rawJson)
    } catch {
      return { error: 'JSON không hợp lệ. Vui lòng kiểm tra cú pháp.' }
    }

    const result = schema.safeParse(json)
    if (!result.success) {
      const issue = result.error.issues[0]
      const path = issue?.path.length ? `${formatPath(issue.path)}: ` : ''
      return { error: `${path}${issue?.message ?? 'Dữ liệu không hợp lệ'}` }
    }
    return { data: result.data }
  }, [rawJson, maxBytes, schema])

  const error = fileError ?? parsed.error

  const replaceText = (text: string) => {
    setFileError(undefined)
    setRawJson(text)
  }

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > maxBytes) {
      setFileError(
        `File quá lớn (tối đa ${formatBytes(maxBytes)}). Hãy chia nhỏ danh sách.`,
      )
      return
    }
    replaceText(await file.text())
  }

  const handleSubmit = async () => {
    if (parsed.data === undefined) return
    setIsSubmitting(true)
    try {
      setReport(await onSubmit(parsed.data))
    } catch (failure) {
      toast.error(
        describeFailure(
          failure,
          'Chưa nhập được. Bạn thử lại nhé.',
          failureByCode,
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (report !== null) {
    return (
      <div className='min-w-0 space-y-4'>
        <p className='bg-mint text-mint-foreground flex gap-2.5 rounded-xl p-4 text-[15px]'>
          <CircleCheck className='mt-0.5 size-5 shrink-0' />
          {report}
        </p>
        <FormSubmit type='button' onClick={onClose}>
          Xong
        </FormSubmit>
      </div>
    )
  }

  return (
    <div className='min-w-0 space-y-4'>
      <div className='space-y-2'>
        <Label htmlFor={fieldId} className='text-[15px] font-semibold'>
          Dán JSON vào đây
        </Label>
        <Textarea
          id={fieldId}
          className='bg-card [field-sizing:fixed] h-48 min-w-0 resize-y rounded-xl px-3.5 py-3 font-mono text-sm break-all'
          value={rawJson}
          onChange={(event) => replaceText(event.target.value)}
          placeholder={sample}
          spellCheck={false}
        />
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <input
          ref={fileInputRef}
          type='file'
          accept='application/json,.json'
          className='hidden'
          aria-label='Chọn file JSON'
          onChange={handleFileUpload}
        />
        <Button
          type='button'
          variant='outline'
          size='touch'
          onClick={() => fileInputRef.current?.click()}
        >
          <FileUp />
          Chọn file
        </Button>
        <Button
          type='button'
          variant='ghost'
          size='touch'
          onClick={() => replaceText(sample)}
        >
          Chèn mẫu
        </Button>
        {parsed.data !== undefined && (
          <span
            role='status'
            className='text-primary ml-auto text-[15px] font-semibold'
          >
            {summarize(parsed.data)}
          </span>
        )}
      </div>

      {error && (
        <p role='alert' className='text-destructive text-sm'>
          {error}
        </p>
      )}
      {(disabledReason ?? note) && (
        <FormNote>{disabledReason ?? note}</FormNote>
      )}

      <FormSubmit
        type='button'
        onClick={handleSubmit}
        isLoading={isSubmitting}
        disabled={parsed.data === undefined || Boolean(disabledReason)}
      >
        {submitLabel(parsed.data)}
      </FormSubmit>
    </div>
  )
}
