import fileApiRequest from '@/api-requests/file.api-request'
import { FILE_PURPOSE } from '@/constants'
import { server } from '@/testing/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useUploadFileMutation } from './file.query'

const presignedUpload = {
  method: 'PUT',
  url: 'https://storage.test/quarantine/f1.png',
  headers: { 'Content-Type': 'image/png' },
  expiresAt: '2026-12-12T00:05:00.000Z',
}

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

function mockServer(complete: Record<string, unknown>) {
  const initBodies: unknown[] = []
  server.use(
    http.post('*/v1/file/uploads', async ({ request }) => {
      initBodies.push(await request.json())
      return HttpResponse.json({
        success: true,
        data: { fileId: 'f1', upload: presignedUpload },
      })
    }),
    http.post('*/v1/file/:id/complete', ({ params }) =>
      HttpResponse.json({
        success: true,
        data: { fileId: params.id, ...complete },
      }),
    ),
  )
  return initBodies
}

const avatar = new File(['png'], 'me.png', { type: 'image/PNG' })

const uploadWith = (
  input: Partial<
    Parameters<ReturnType<typeof useUploadFileMutation>['mutateAsync']>[0]
  >,
) => {
  const { result } = renderHook(() => useUploadFileMutation(), { wrapper })
  return result.current.mutateAsync({
    file: avatar,
    purpose: FILE_PURPOSE.AVATAR,
    ...input,
  })
}

describe('useUploadFileMutation', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('starts the upload, sends the file to storage, then completes it', async () => {
    const initBodies = mockServer({
      status: 'READY',
      url: 'https://cdn.test/f1.png',
    })
    const putToStorage = vi
      .spyOn(fileApiRequest, 'uploadToPresignedUrl')
      .mockResolvedValue()
    const onProgress = vi.fn()
    const onVerifying = vi.fn()

    const result = await uploadWith({ onProgress, onVerifying })

    expect(initBodies).toEqual([
      {
        fileName: 'me.png',
        contentType: 'image/png',
        sizeBytes: 3,
        purpose: FILE_PURPOSE.AVATAR,
      },
    ])
    expect(putToStorage).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'PUT',
        url: presignedUpload.url,
        headers: presignedUpload.headers,
        file: avatar,
        onProgress,
      }),
    )
    expect(onVerifying).toHaveBeenCalledTimes(1)
    expect(result).toMatchObject({
      fileId: 'f1',
      url: 'https://cdn.test/f1.png',
    })
  })

  it('refuses an invalid file before calling the server', async () => {
    const initBodies = mockServer({ status: 'READY' })

    await expect(
      uploadWith({ file: new File(['x'], 'me.gif', { type: 'image/gif' }) }),
    ).rejects.toThrow('Định dạng file không được hỗ trợ.')
    expect(initBodies).toEqual([])
  })

  it('fails with the reason the server gives for a rejected file', async () => {
    mockServer({ status: 'REJECTED', rejectReason: 'INVALID_FILE_TYPE' })
    vi.spyOn(fileApiRequest, 'uploadToPresignedUrl').mockResolvedValue()

    await expect(uploadWith({})).rejects.toThrow('INVALID_FILE_TYPE')
  })

  it('does not complete a file that never reached storage', async () => {
    let completed = false
    mockServer({ status: 'READY' })
    server.use(
      http.post('*/v1/file/:id/complete', () => {
        completed = true
        return HttpResponse.json({ success: true, data: {} })
      }),
    )
    vi.spyOn(fileApiRequest, 'uploadToPresignedUrl').mockRejectedValue(
      new Error('Object store upload failed with status 403'),
    )

    await expect(uploadWith({})).rejects.toThrow('status 403')
    expect(completed).toBe(false)
  })
})
