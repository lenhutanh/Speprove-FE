import fileApiRequest from '@/api-requests/file.api-request'
import { FILE_STATUS } from '@/constants'
import { FilePurpose, FileResponse } from '@/types'
import { uploadFileSchema } from '@/validations/file.schema'
import { useMutation } from '@tanstack/react-query'

export interface UploadFileMutationInput {
  file: File
  purpose: FilePurpose
  onProgress?: (percent: number) => void
  onVerifying?: () => void
  signal?: AbortSignal
}

export const useUploadFileMutation = () => {
  return useMutation({
    mutationKey: ['upload-file'],
    mutationFn: async ({
      file,
      purpose,
      onProgress,
      onVerifying,
      signal,
    }: UploadFileMutationInput): Promise<FileResponse> => {
      const validation = uploadFileSchema.safeParse({ file, purpose })
      if (!validation.success) {
        throw new Error(validation.error.issues[0]?.message ?? 'Invalid file')
      }

      const contentType =
        file.type.split(';')[0]?.trim().toLowerCase() ||
        'application/octet-stream'

      const initRes = await fileApiRequest.initUpload({
        fileName: file.name,
        contentType,
        sizeBytes: file.size,
        purpose,
      })
      const init = initRes.data

      await fileApiRequest.uploadToPresignedUrl({
        method: init.upload.method,
        url: init.upload.url,
        headers: init.upload.headers,
        file,
        onProgress,
        signal,
      })

      onVerifying?.()
      const completeRes = await fileApiRequest.complete(init.fileId)
      const completed = completeRes.data

      if (completed.status !== FILE_STATUS.READY) {
        throw new Error(completed.rejectReason ?? 'File validation failed')
      }

      return completed
    },
  })
}
