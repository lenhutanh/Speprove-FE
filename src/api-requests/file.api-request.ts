import { apiClient } from '@/lib/api-client'
import {
  ApiResponse,
  FileResponse,
  InitUploadRequest,
  InitUploadResponse,
} from '@/types'

const FORBIDDEN_XHR_HEADERS = new Set([
  'content-length',
  'host',
  'origin',
  'referer',
])

export interface PresignedUploadOptions {
  method?: string
  url: string
  headers: Record<string, string>
  file: File
  onProgress?: (percent: number) => void
  signal?: AbortSignal
}

function uploadToPresignedUrl({
  method = 'PUT',
  url,
  headers,
  file,
  onProgress,
  signal,
}: PresignedUploadOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Upload aborted', 'AbortError'))
      return
    }

    const xhr = new XMLHttpRequest()
    xhr.open(method.toUpperCase(), url, true)

    for (const [key, value] of Object.entries(headers)) {
      if (!FORBIDDEN_XHR_HEADERS.has(key.toLowerCase())) {
        xhr.setRequestHeader(key, value)
      }
    }

    const onAbort = () => {
      xhr.abort()
      reject(new DOMException('Upload aborted', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })

    const cleanup = () => signal?.removeEventListener('abort', onAbort)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress?.(
          Math.min(100, Math.round((event.loaded / event.total) * 100)),
        )
      }
    }

    xhr.onload = () => {
      cleanup()
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100)
        resolve()
      } else {
        reject(
          new Error(`Object store upload failed with status ${xhr.status}`),
        )
      }
    }

    xhr.onerror = () => {
      cleanup()
      reject(new Error('Network error while uploading file to object store.'))
    }

    xhr.send(file)
  })
}

const fileApiRequest = {
  initUpload: (body: InitUploadRequest) =>
    apiClient.post<ApiResponse<InitUploadResponse>>('/v1/file/uploads', body),

  uploadToPresignedUrl,

  complete: (fileId: string) =>
    apiClient.post<ApiResponse<FileResponse>>(`/v1/file/${fileId}/complete`),

  getById: (fileId: string) =>
    apiClient.get<ApiResponse<FileResponse>>(`/v1/file/${fileId}`),
}

export default fileApiRequest
