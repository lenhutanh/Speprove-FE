'use client'

import { Button } from '@/components/ui/button'
import { useOpenLevelTest } from '@/features/learning-path/use-open-level-test'
import { LEVEL_TEST_TYPE } from '@/features/practice/mock-test.constants'
import { Link } from '@/i18n/navigation'
import { SurveyQuestion } from './survey-screen'

/** Where the learner goes when they take the test later. */
export default function TestOffer({ laterHref }: { laterHref: string }) {
  const { openLevelTest, isOpening } = useOpenLevelTest()

  return (
    <SurveyQuestion
      title='Xong rồi! Giờ mình tìm điểm xuất phát nhé?'
      description='Bạn nói 6 câu ngắn, khoảng 7 phút, miễn phí. Có kết quả là có lộ trình ngay.'
    >
      <div className='grid gap-3'>
        <Button
          size='xl'
          disabled={isOpening}
          onClick={() =>
            openLevelTest({ kind: LEVEL_TEST_TYPE.PLACEMENT, points: 0 })
          }
        >
          Đo trình độ ngay
        </Button>
        <Button asChild size='xl' variant='outline'>
          <Link href={laterHref} replace>
            Để sau
          </Link>
        </Button>
        <p className='text-muted-foreground text-[15px]'>
          Nếu để sau, tuần đầu của bạn là 5 câu khởi động. Trả lời đủ 5 câu là
          lộ trình thật tự mở ra.
        </p>
      </div>
    </SurveyQuestion>
  )
}
