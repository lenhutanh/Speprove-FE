'use client'

import { Button } from '@/components/ui/button'
import { DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FileUp, Loader2 } from 'lucide-react'
import { useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import type { ZodType } from 'zod'

interface ImportJsonPanelProps<T> {
  onClose: () => void
  sample: string
  placeholder?: string
  submitLabel: string
  maxBytes: number
  disabledReason?: string
  schema: ZodType<T>
  summarize: (data: T) => ReactNode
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
  placeholder = 'Dán JSON tại đây...',
  submitLabel,
  maxBytes,
  disabledReason,
  schema,
  summarize,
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
    setFileError(undefined)
    setRawJson(await file.text())
  }

  const handleSubmit = async () => {
    if (parsed.data === undefined) return
    setIsSubmitting(true)
    try {
      setReport(await onSubmit(parsed.data))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Import thất bại')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className='min-w-0 space-y-4'>
      {report !== null ? (
        <div className='border-border bg-muted/40 rounded-md border p-4 text-sm'>
          {report}
        </div>
      ) : (
        <div className='min-w-0 space-y-3'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <Label htmlFor={fieldId}>Nội dung JSON</Label>
            <div className='flex items-center gap-2'>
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
                size='sm'
                onClick={() => fileInputRef.current?.click()}
              >
                <FileUp className='size-4' />
                Chọn file .json
              </Button>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                onClick={() => {
                  setFileError(undefined)
                  setRawJson(sample)
                }}
              >
                Chèn mẫu
              </Button>
            </div>
          </div>

          <Textarea
            id={fieldId}
            rows={12}
            className='[field-sizing:fixed] h-64 max-h-72 min-w-0 resize-y overflow-y-auto font-mono text-xs break-all'
            value={rawJson}
            onChange={(e) => {
              setFileError(undefined)
              setRawJson(e.target.value)
            }}
            placeholder={placeholder}
          />

          {disabledReason && (
            <p className='text-muted-foreground text-xs'>{disabledReason}</p>
          )}

          {(fileError || parsed.error) && (
            <p role='alert' className='text-destructive text-xs'>
              {fileError ?? parsed.error}
            </p>
          )}

          {parsed.data !== undefined && (
            <div className='border-border bg-muted/40 flex flex-wrap items-center gap-2 rounded-md border p-3 text-xs'>
              {summarize(parsed.data)}
            </div>
          )}
        </div>
      )}

      <DialogFooter>
        {report !== null ? (
          <Button type='button' onClick={onClose}>
            Xong
          </Button>
        ) : (
          <>
            <Button
              type='button'
              variant='outline'
              onClick={onClose}
              disabled={isSubmitting}
            >
              Huỷ
            </Button>
            <Button
              type='button'
              onClick={handleSubmit}
              disabled={
                parsed.data === undefined ||
                isSubmitting ||
                Boolean(disabledReason)
              }
            >
              {isSubmitting && <Loader2 className='size-4 animate-spin' />}
              {submitLabel}
            </Button>
          </>
        )}
      </DialogFooter>
    </div>
  )
}
