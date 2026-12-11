import { FILE_PURPOSE, FILE_STATUS } from '@/constants'

export type FilePurpose = (typeof FILE_PURPOSE)[keyof typeof FILE_PURPOSE]
export type FileStatus = (typeof FILE_STATUS)[keyof typeof FILE_STATUS]
export type FileVisibility = 'PUBLIC' | 'PRIVATE'

export interface InitUploadRequest {
  fileName: string
  contentType: string
  sizeBytes: number
  purpose: FilePurpose
}

export interface InitUploadResponse {
  fileId: string
  upload: {
    method: 'PUT'
    url: string
    headers: Record<string, string>
    expiresAt: string
  }
}

export interface FileResponse {
  fileId: string
  status: FileStatus
  purpose: FilePurpose
  visibility: FileVisibility
  fileName: string
  mimeType: string
  sizeBytes: number
  url?: string
  rejectReason?: string
  createdAt?: string
}
