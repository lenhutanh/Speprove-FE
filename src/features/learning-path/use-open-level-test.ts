'use client'

import { ErrorCodes } from '@/constants'
import { useStartLevelTestMutation } from '@/features/learning-path/learning-path.query'
import type { LevelTest } from '@/features/learning-path/learning-path.type'
import { useNavigate } from '@/hooks'
import { isApiError } from '@/lib/api-error'
import route from '@/routes'
import { toast } from 'sonner'

const CONFLICT = 409

function errorText(error: unknown): string {
  if (!isApiError(error))
    return 'Chưa mở được bài. Bạn thử lại sau ít phút nhé.'
  if (error.errorCode === ErrorCodes.INSUFFICIENT_BALANCE) {
    return 'Bạn chưa đủ credit cho bài này. Chưa có credit nào bị trừ.'
  }
  return error.status === CONFLICT
    ? 'Bài này vừa thay đổi, chưa có credit nào bị trừ. Bạn xem lại rồi thử lần nữa nhé.'
    : 'Chưa mở được bài. Bạn thử lại sau ít phút nhé.'
}

/** Opens a test of the path in the test room, at the price that is shown; an unfinished one is opened again. */
export function useOpenLevelTest() {
  const navigate = useNavigate()
  const { mutate, isPending, isSuccess } = useStartLevelTestMutation()

  const openLevelTest = ({
    kind,
    points,
  }: Pick<LevelTest, 'kind' | 'points'>) =>
    mutate(
      { kind, acceptedPoints: points },
      {
        onSuccess: ({ data }) =>
          navigate(`${route.mockTest}/${data.mockTestId}`),
        onError: (error) => toast.error(errorText(error)),
      },
    )

  return { openLevelTest, isOpening: isPending || isSuccess }
}
