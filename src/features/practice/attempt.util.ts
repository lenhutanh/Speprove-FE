import {
  ATTEMPT_STATUS,
  type AttemptStatus,
} from '@/features/practice/attempt.constants'
import type { AttemptListItem } from '@/features/practice/attempt.type'

export const newIdempotencyKey = (): string => crypto.randomUUID()

export type RecordingKey = { blob: Blob; key: string }

export const keyForRecording = (
  previous: RecordingKey | null,
  blob: Blob,
): RecordingKey =>
  previous && previous.blob === blob
    ? previous
    : { blob, key: newIdempotencyKey() }

const RECORDING_EXTENSION: Record<string, string> = {
  'audio/wav': 'wav',
  'audio/webm': 'webm',
  'audio/mp4': 'm4a',
  'audio/ogg': 'ogg',
  'audio/mpeg': 'mp3',
}

export const recordingFile = (blob: Blob): File => {
  const type = blob.type.split(';')[0]?.trim().toLowerCase() || 'audio/wav'
  const extension = RECORDING_EXTENSION[type] ?? 'wav'
  return new File([blob], `recording.${extension}`, { type })
}

export const isBeingScored = ({ status }: { status: AttemptStatus }) =>
  status === ATTEMPT_STATUS.PENDING || status === ATTEMPT_STATUS.SCORING

/** The scored answer to the same question that came just before this one. */
export const previousAnswer = (
  answers: AttemptListItem[],
  { id, createdAt }: Pick<AttemptListItem, 'id' | 'createdAt'>,
) =>
  answers.find(
    (item) =>
      item.id !== id &&
      item.status === ATTEMPT_STATUS.DONE &&
      item.createdAt < createdAt,
  )
