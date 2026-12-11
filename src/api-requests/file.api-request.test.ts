import { server } from '@/testing/server'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import fileApiRequest from './file.api-request'

class FakeXhr {
  static instances: FakeXhr[] = []
  method = ''
  url = ''
  headers: Record<string, string> = {}
  body: unknown
  status = 0
  aborted = false
  upload: { onprogress?: (event: Partial<ProgressEvent>) => void } = {}
  onload?: () => void
  onerror?: () => void

  constructor() {
    FakeXhr.instances.push(this)
  }

  open(method: string, url: string) {
    this.method = method
    this.url = url
  }

  setRequestHeader(key: string, value: string) {
    this.headers[key] = value
  }

  send(body: unknown) {
    this.body = body
  }

  abort() {
    this.aborted = true
  }

  respond(status: number) {
    this.status = status
    this.onload?.()
  }
}

const sentXhr = () => FakeXhr.instances[0]

const file = new File(['png'], 'me.png', { type: 'image/png' })
const upload = (
  options: Partial<
    Parameters<typeof fileApiRequest.uploadToPresignedUrl>[0]
  > = {},
) =>
  fileApiRequest.uploadToPresignedUrl({
    url: 'https://storage.test/quarantine/f.png?X-Amz-Signature=s',
    headers: { 'Content-Type': 'image/png' },
    file,
    ...options,
  })

describe('uploadToPresignedUrl', () => {
  beforeEach(() => {
    FakeXhr.instances = []
    vi.stubGlobal('XMLHttpRequest', FakeXhr)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends the file to the signed URL with the signed headers', async () => {
    const done = upload({
      method: 'put',
      headers: {
        'Content-Type': 'image/png',
        'Content-Length': '3',
        Host: 'x',
      },
    })
    sentXhr().respond(200)

    await expect(done).resolves.toBeUndefined()
    expect(sentXhr()).toMatchObject({
      method: 'PUT',
      url: 'https://storage.test/quarantine/f.png?X-Amz-Signature=s',
      headers: { 'Content-Type': 'image/png' },
      body: file,
    })
  })

  it('reports progress as a percentage and ends at 100', async () => {
    const onProgress = vi.fn()
    const done = upload({ onProgress })

    sentXhr().upload.onprogress?.({
      lengthComputable: true,
      loaded: 1,
      total: 3,
    })
    sentXhr().upload.onprogress?.({
      lengthComputable: false,
      loaded: 2,
      total: 0,
    })
    sentXhr().respond(204)
    await done

    expect(onProgress.mock.calls).toEqual([[33], [100]])
  })

  it('fails when the store refuses the upload', async () => {
    const done = upload()
    sentXhr().respond(403)

    await expect(done).rejects.toThrow(
      'Object store upload failed with status 403',
    )
  })

  it('fails on a network error', async () => {
    const done = upload()
    sentXhr().onerror?.()

    await expect(done).rejects.toThrow('Network error')
  })

  it('stops the upload when the caller aborts', async () => {
    const controller = new AbortController()
    const done = upload({ signal: controller.signal })

    controller.abort()

    await expect(done).rejects.toMatchObject({ name: 'AbortError' })
    expect(sentXhr().aborted).toBe(true)
  })

  it('does not start when the signal is already aborted', async () => {
    const controller = new AbortController()
    controller.abort()

    await expect(upload({ signal: controller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    })
    expect(FakeXhr.instances).toHaveLength(0)
  })
})

describe('file endpoints', () => {
  it('reads a file by its id', async () => {
    server.use(
      http.get('*/v1/file/:id', ({ params }) =>
        HttpResponse.json({
          success: true,
          data: { fileId: params.id, status: 'READY' },
        }),
      ),
    )

    const res = await fileApiRequest.getById('f1')

    expect(res.data).toEqual({ fileId: 'f1', status: 'READY' })
  })
})
