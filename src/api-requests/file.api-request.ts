import { apiClient } from '@/lib/api-client'
import { ApiResponse, AudioFileResponse, ImageFileResponse } from '@/types'

const fileApiRequest = {
  uploadAudio: (body: FormData) =>
    apiClient.post<ApiResponse<AudioFileResponse>>(
      '/v1/file/upload-audio',
      body,
    ),
  uploadImage: (body: FormData) =>
    apiClient.post<ApiResponse<ImageFileResponse>>(
      '/v1/file/upload-image',
      body,
    ),
}

export default fileApiRequest
