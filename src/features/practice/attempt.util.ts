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
