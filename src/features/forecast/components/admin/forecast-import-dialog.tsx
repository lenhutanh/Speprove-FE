'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FileUp, Loader2 } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useImportForecastMutation } from '../../forecast.queries'
import { importForecastSchema } from '../../forecast.schema'
import type { ImportForecastPayload } from '../../forecast.types'

interface ForecastImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImported?: (forecastId: string) => void
}

const SAMPLE_JSON = JSON.stringify(
  {
    quarter: 1,
    year: new Date().getFullYear(),
    part1: [
      {
        topicName: 'Work and Study',
        questions: ['Do you work or are you a student?'],
      },
    ],
    part23: [
      {
        cueCard: 'Describe a book you recently read',
        category: 'OBJECT',
        bullets: ['What the book was', 'Why you chose it'],
        part3Questions: ['Why do people enjoy reading fiction?'],
      },
    ],
  },
  null,
  2,
)

export function ForecastImportDialog({
  open,
  onOpenChange,
  onImported,
}: ForecastImportDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [rawJson, setRawJson] = useState('')
  const importMutation = useImportForecastMutation()

  const parsed = useMemo<{
    data?: ImportForecastPayload
    error?: string
  }>(() => {
    if (!rawJson.trim()) return {}
    let json: unknown
    try {
      json = JSON.parse(rawJson)
    } catch {
      return { error: 'JSON không hợp lệ. Vui lòng kiểm tra cú pháp.' }
    }

    const result = importForecastSchema.safeParse(json)
    if (!result.success) {
      const firstIssue = result.error.issues[0]
      const path = firstIssue?.path.length
        ? `${firstIssue.path.join('.')}: `
        : ''
      return {
        error: `${path}${firstIssue?.message ?? 'Dữ liệu không hợp lệ'}`,
      }
    }

    return { data: result.data }
  }, [rawJson])

  const summary = useMemo(() => {
    if (!parsed.data) return null
    const part1Topics = parsed.data.part1.length
    const part1Questions = parsed.data.part1.reduce(
      (sum, topic) => sum + topic.questions.length,
      0,
    )
    const cueCards = parsed.data.part23.length
    const part3Questions = parsed.data.part23.reduce(
      (sum, card) => sum + card.part3Questions.length,
      0,
    )
    return { part1Topics, part1Questions, cueCards, part3Questions }
  }, [parsed.data])

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const text = await file.text()
    setRawJson(text)
  }

  const handleImport = async () => {
    if (!parsed.data) return
    try {
      const res = await importMutation.mutateAsync(parsed.data)
      toast.success(res.message || 'Import Forecast thành công')
      setRawJson('')
      onOpenChange(false)
      if (res.data?.id) {
        onImported?.(res.data.id)
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Import Forecast thất bại',
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>Import Forecast từ JSON</DialogTitle>
          <DialogDescription>
            Tạo nhanh Forecast bản nháp cùng toàn bộ chủ đề Part 1 và Cue Card
            Part 2/3.
          </DialogDescription>
        </DialogHeader>

        <div className='min-w-0 space-y-3'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <Label htmlFor='forecast-import-json'>Nội dung JSON</Label>
            <div className='flex items-center gap-2'>
              <input
                ref={fileInputRef}
                type='file'
                accept='application/json,.json'
                className='hidden'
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
                onClick={() => setRawJson(SAMPLE_JSON)}
              >
                Chèn mẫu
              </Button>
            </div>
          </div>

          <Textarea
            id='forecast-import-json'
            rows={12}
            className='[field-sizing:fixed] h-64 max-h-72 min-w-0 resize-y overflow-y-auto font-mono text-xs break-all'
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            placeholder='Dán JSON Forecast tại đây...'
          />

          {parsed.error && (
            <p className='text-destructive text-xs'>{parsed.error}</p>
          )}

          {summary && parsed.data && (
            <div className='border-border bg-muted/40 flex flex-wrap items-center gap-2 rounded-md border p-3 text-xs'>
              <Badge variant='secondary'>
                Quý {parsed.data.quarter} / {parsed.data.year}
              </Badge>
              <Badge variant='outline'>
                Part 1: {summary.part1Topics} chủ đề ({summary.part1Questions}{' '}
                câu)
              </Badge>
              <Badge variant='outline'>
                Part 2 & 3: {summary.cueCards} cue card (
                {summary.part3Questions} câu Part 3)
              </Badge>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={importMutation.isPending}
          >
            Huỷ
          </Button>
          <Button
            type='button'
            onClick={handleImport}
            disabled={!parsed.data || importMutation.isPending}
          >
            {importMutation.isPending && (
              <Loader2 className='size-4 animate-spin' />
            )}
            Import Forecast
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
