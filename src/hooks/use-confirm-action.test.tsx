import { ErrorCodes } from '@/constants'
import { ApiError } from '@/lib/api-error'
import { act, renderHook } from '@testing-library/react'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useConfirmAction } from './use-confirm-action'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

type Item = { id: string; name: string }
const item: Item = { id: 't1', name: 'Music' }

const setup = (run: (item: Item) => Promise<unknown>) =>
  renderHook(() =>
    useConfirmAction<Item>({
      describe: (target) => ({
        title: 'Tắt chủ đề',
        description: `Tắt "${target.name}"?`,
        confirmLabel: 'Tắt',
        success: 'Đã tắt chủ đề',
        failure: 'Chưa tắt được chủ đề',
        failureByCode: { [ErrorCodes.CONFLICT]: 'Chủ đề đang được dùng' },
        variant: 'destructive',
      }),
      run,
    }),
  )

describe('useConfirmAction', () => {
  beforeEach(() => vi.clearAllMocks())

  it('is closed until an item is requested, then describes that item', () => {
    const { result } = setup(vi.fn())

    expect(result.current.confirmProps.open).toBe(false)

    act(() => result.current.request(item))

    expect(result.current.confirmProps).toMatchObject({
      open: true,
      title: 'Tắt chủ đề',
      description: 'Tắt "Music"?',
      confirmLabel: 'Tắt',
      variant: 'destructive',
      isLoading: false,
    })
  })

  it('runs nothing until the admin confirms, and nothing when they cancel', () => {
    const run = vi.fn()
    const { result } = setup(run)

    act(() => result.current.request(item))
    act(() => result.current.confirmProps.onOpenChange(false))

    expect(run).not.toHaveBeenCalled()
    expect(result.current.confirmProps.open).toBe(false)
  })

  it('runs the action on confirm, says so in its own words and closes', async () => {
    const run = vi.fn().mockResolvedValue({ message: 'Topic updated' })
    const { result } = setup(run)

    act(() => result.current.request(item))
    await act(() => result.current.confirmProps.onConfirm())

    expect(run).toHaveBeenCalledWith(item)
    expect(toast.success).toHaveBeenCalledWith('Đã tắt chủ đề')
    expect(result.current.confirmProps.open).toBe(false)
  })

  it('shows the error of a failed action and closes', async () => {
    const { result } = setup(
      vi.fn().mockRejectedValue(new Error('Topic not found')),
    )

    act(() => result.current.request(item))
    await act(() => result.current.confirmProps.onConfirm())

    expect(toast.error).toHaveBeenCalledWith('Chưa tắt được chủ đề')
    expect(toast.success).not.toHaveBeenCalled()
    expect(result.current.confirmProps.open).toBe(false)
  })

  it('names the cause it knows', async () => {
    const { result } = setup(
      vi
        .fn()
        .mockRejectedValue(
          new ApiError(409, { errorCode: ErrorCodes.CONFLICT }),
        ),
    )

    act(() => result.current.request(item))
    await act(() => result.current.confirmProps.onConfirm())

    expect(toast.error).toHaveBeenCalledWith('Chủ đề đang được dùng')
  })

  it('cannot be closed while the action runs', async () => {
    let finish: () => void = () => undefined
    const run = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    const { result } = setup(run)

    act(() => result.current.request(item))
    let confirming: Promise<void> = Promise.resolve()
    act(() => {
      confirming =
        result.current.confirmProps.onConfirm() as unknown as Promise<void>
    })

    expect(result.current.confirmProps.isLoading).toBe(true)
    act(() => result.current.confirmProps.onOpenChange(false))
    expect(result.current.confirmProps.open).toBe(true)

    await act(async () => {
      finish()
      await confirming
    })

    expect(result.current.confirmProps.isLoading).toBe(false)
    expect(result.current.confirmProps.open).toBe(false)
  })
})
