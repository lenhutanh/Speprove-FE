'use client'

import { ErrorCodes, FILE_PURPOSE } from '@/constants'
import { MIN_RECORDING_SECONDS } from '@/features/practice/attempt.constants'
import {
  attemptKeys,
  useCreateAttemptMutation,
} from '@/features/practice/attempt.query'
import {
  newIdempotencyKey,
  recordingFile,
} from '@/features/practice/attempt.util'
import { useRecordingCountdown } from '@/features/practice/hooks/use-recording-countdown'
import type { RecordingTrouble } from '@/features/practice/recording-trouble.constants'
import { useRecorder } from '@/hooks'
import { pausePlayingAudio } from '@/hooks/use-audio'
import { isApiError } from '@/lib/api-error'
import { logger } from '@/lib/logger'
import { accountKeys } from '@/queries'
import { useUploadFileMutation } from '@/queries/file.query'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

const TROUBLE_OF_ERROR: Record<string, RecordingTrouble> = {
  [ErrorCodes.NO_SPEECH_DETECTED]: 'no_speech',
  [ErrorCodes.UNREADABLE_AUDIO]: 'unreadable',
}

type Recording = {
  blob: Blob
  url: string
  /** The same recording sent twice is one answer, and is paid once */
  idempotencyKey: string
  fileId?: string
}

interface UseAnswerRecordingOptions {
  questionId: string
  forecastId: string
  part: number
  onSent: (attemptId: string) => void
  onShortOfCredit: () => void
}

/** Records one answer, keeps it for listening, and sends it for scoring. */
export function useAnswerRecording({
  questionId,
  forecastId,
  part,
  onSent,
  onShortOfCredit,
}: UseAnswerRecordingOptions) {
  const queryClient = useQueryClient()
  const recorder = useRecorder()
  const upload = useUploadFileMutation()
  const createAttempt = useCreateAttemptMutation()

  const [recording, setRecording] = useState<Recording | null>(null)
  const [trouble, setTrouble] = useState<RecordingTrouble | null>(null)
  const [isSending, setIsSending] = useState(false)

  const recordingUrl = recording?.url
  useEffect(() => {
    if (!recordingUrl) return
    return () => URL.revokeObjectURL(recordingUrl)
  }, [recordingUrl])

  const finish = async () => {
    stopCountdown()
    try {
      const blob = await recorder.stopRecording()
      if (maxTime - countdown < MIN_RECORDING_SECONDS) {
        setTrouble('too_short')
        return
      }
      setRecording({
        blob,
        url: URL.createObjectURL(blob),
        idempotencyKey: newIdempotencyKey(),
      })
    } catch (error) {
      logger.error('Failed to stop practice recording', error)
      setTrouble('unknown')
    }
  }

  const { countdown, maxTime, startCountdown, stopCountdown } =
    useRecordingCountdown({
      part,
      isRecording: recorder.isRecording,
      onAutoStop: () => void finish(),
    })

  const start = async () => {
    pausePlayingAudio()
    setRecording(null)
    setTrouble(null)
    if (!(await recorder.startRecording())) return

    startCountdown()
  }

  const uploadOnce = async ({ blob, fileId }: Recording) => {
    if (fileId) return fileId

    const { fileId: newFileId } = await upload.mutateAsync({
      file: recordingFile(blob),
      purpose: FILE_PURPOSE.SPEAKING_AUDIO,
    })
    setRecording((current) => current && { ...current, fileId: newFileId })
    return newFileId
  }

  const send = async () => {
    if (!recording) return

    setTrouble(null)
    setIsSending(true)
    try {
      const audioFileId = await uploadOnce(recording)
      const { data } = await createAttempt.mutateAsync({
        body: { questionId, audioFileId, forecastId },
        idempotencyKey: recording.idempotencyKey,
      })
      setRecording(null)
      void queryClient.invalidateQueries({ queryKey: attemptKeys.all })
      void queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
      onSent(data.id)
    } catch (error) {
      const code = isApiError(error) ? error.errorCode : undefined
      if (code === ErrorCodes.INSUFFICIENT_BALANCE) {
        onShortOfCredit()
      } else {
        setTrouble((code && TROUBLE_OF_ERROR[code]) || 'not_sent')
      }
    } finally {
      setIsSending(false)
    }
  }

  return {
    analyser: recorder.analyser,
    isRecording: recorder.isRecording,
    secondsLeft: countdown,
    maxSeconds: maxTime,
    recordingUrl,
    trouble: trouble ?? recorder.errorKind,
    isSending,
    start,
    finish,
    send,
  }
}
