'use client'

import { useStartLevelTestMutation } from '@/features/learning-path/learning-path.query'
import { useNavigate } from '@/hooks'
import route from '@/routes'
import { toast } from 'sonner'

/** Opens the free test in the mock test room; an unfinished one is opened again. */
export function useOpenLevelTest() {
  const navigate = useNavigate()
  const { mutate, isPending, isSuccess } = useStartLevelTestMutation()

  const openLevelTest = () =>
    mutate(undefined, {
      onSuccess: ({ data }) => navigate(`${route.mockTest}/${data.mockTestId}`),
      onError: () =>
        toast.error('Chưa mở được bài đo. Bạn thử lại sau ít phút nhé.'),
    })

  return { openLevelTest, isOpening: isPending || isSuccess }
}
