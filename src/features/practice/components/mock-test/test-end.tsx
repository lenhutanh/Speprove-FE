'use client'

import { ResultMessage } from '@/components/shared/result-message'
import { Button } from '@/components/ui/button'
import { ExaminerSpeaking } from '@/features/practice/components/mock-test/examiner-speaking'
import { isMarked, setMark } from '@/features/practice/round-marks'
import { Link } from '@/i18n/navigation'
import route from '@/routes'
import { Check } from 'lucide-react'
import { useState } from 'react'

const CLOSING = 'closing'

interface TestEndProps {
  mockTestId: string
  /** The last words of the examiner */
  closing?: string | null
}

export function TestEnd({ mockTestId, closing }: TestEndProps) {
  const [isOver, setIsOver] = useState(
    () => !closing || isMarked(mockTestId, 'heard', CLOSING),
  )
  const end = () => {
    setMark(mockTestId, 'heard', CLOSING)
    setIsOver(true)
  }

  if (closing && !isOver) {
    return (
      <ExaminerSpeaking
        sounds={[closing]}
        description='Bạn đã trả lời câu cuối cùng.'
        onDone={end}
        onFailed={end}
      />
    )
  }

  return (
    <ResultMessage
      icon={<Check />}
      tone='success'
      title='Bạn thi xong rồi!'
      description='Kết quả có sau khoảng 1 đến 2 phút. Có điểm là mình báo cho bạn.'
      actions={
        <>
          <Button asChild size='xl'>
            <Link href={`${route.mockTest}/${mockTestId}/result`}>
              Xem kết quả
            </Link>
          </Button>
          <Button asChild size='xl' variant='outline'>
            <Link href={route.learningPath}>Về lộ trình</Link>
          </Button>
        </>
      }
    />
  )
}
