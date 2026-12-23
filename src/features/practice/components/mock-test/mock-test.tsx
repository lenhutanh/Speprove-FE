'use client'

import { Container } from '@/components/layout'
import { ChoiceRow } from '@/components/shared/choice-row'
import { Credit } from '@/components/shared/credit'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { RadioGroup } from '@/components/ui/radio-group'
import { Spinner } from '@/components/ui/spinner'
import { InsufficientBalanceDialog } from '@/features/billing/components/insufficient-balance-dialog'
import { usePricingQuery } from '@/features/billing/pricing.query'
import { findPoints } from '@/features/billing/pricing.util'
import {
  MOCK_TEST_NAMES,
  MOCK_TEST_PRICING_KEY,
  MOCK_TEST_TYPE,
  type MockTestType,
} from '@/features/practice/mock-test.constants'
import { useCreateMockTestMutation } from '@/features/practice/mock-test.query'
import VoiceSelector, {
  RANDOM_VOICE,
} from '@/features/voice/components/voice-selector'
import { useVoiceListQuery } from '@/features/voice/voice.query'
import { useAuth, useNavigate } from '@/hooks'
import { Link } from '@/i18n/navigation'
import { accountKeys } from '@/queries'
import route from '@/routes'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

const TESTS: Record<MockTestType, { size: string; about: string }> = {
  mock_p1: {
    size: '9 câu, 4–5 phút',
    about: 'Giám khảo hỏi về bản thân và những chủ đề quen thuộc.',
  },
  mock_p2: {
    size: '1 cue card, 3–4 phút',
    about: 'Bạn có 1 phút chuẩn bị, có chỗ ghi chú, rồi nói 1 đến 2 phút.',
  },
  mock_p3: {
    size: '4 câu, 4–5 phút',
    about: 'Câu hỏi khái quát hơn, xoay quanh chủ đề của Part 2.',
  },
  full_test: {
    size: '14 câu, 11–14 phút',
    about: 'Đi liền ba phần như ngày thi thật, có band tổng ở cuối.',
  },
}

interface MockTestProps {
  initialType?: MockTestType
}

export default function MockTest({
  initialType = MOCK_TEST_TYPE.FULL_TEST,
}: MockTestProps) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [type, setType] = useState<MockTestType>(initialType)
  const [voiceId, setVoiceId] = useState(RANDOM_VOICE)
  const [isShortOfCredit, setIsShortOfCredit] = useState(false)

  const { data: voices } = useVoiceListQuery()
  const { data: pricing } = usePricingQuery()
  const { mutateAsync: create, isPending } = useCreateMockTestMutation()

  const costOf = (test: MockTestType) => {
    const key = MOCK_TEST_PRICING_KEY[test]
    return findPoints(pricing?.data, key.type, key.part)
  }
  const cost = costOf(type)

  const start = async () => {
    if (!user || cost === undefined) return
    if (user.balance < cost) {
      setIsShortOfCredit(true)
      return
    }

    try {
      const { data } = await create({
        type,
        voiceId: voiceId === RANDOM_VOICE ? undefined : voiceId,
      })
      void queryClient.invalidateQueries({ queryKey: accountKeys.profile() })
      navigate(`${route.mockTest}/${data.id}`)
    } catch {
      toast.error('Chưa mở được phòng thi. Bạn thử lại nhé.')
    }
  }

  return (
    <Container contentClassName='space-y-6'>
      <PageHeader
        title='Thử sức như ngày thi thật'
        description='Giám khảo AI đọc câu hỏi, bạn nghe và trả lời. Câu hỏi không hiện chữ.'
      />

      <div className='grid items-start gap-6 lg:grid-cols-[3fr_2fr]'>
        <RadioGroup
          aria-label='Chọn bài thi'
          value={type}
          onValueChange={(value) => setType(value as MockTestType)}
        >
          {Object.values(MOCK_TEST_TYPE).map((test) => {
            const price = costOf(test)
            return (
              <ChoiceRow
                key={test}
                value={test}
                title={MOCK_TEST_NAMES[test]}
                description={TESTS[test].size}
                aside={
                  price !== undefined && (
                    <Credit
                      amount={price}
                      className='text-foreground text-base font-semibold'
                    />
                  )
                }
              />
            )
          })}
        </RadioGroup>

        <section
          aria-labelledby='chosen-test'
          className='bg-card flex flex-col gap-4.5 rounded-xl border px-5 py-5 sm:px-6'
        >
          <h2 id='chosen-test' className='text-xl font-bold'>
            {MOCK_TEST_NAMES[type]}
          </h2>
          <p>{TESTS[type].about}</p>
          <div className='space-y-2'>
            <p className='text-[15px] font-semibold'>Giọng giám khảo</p>
            <VoiceSelector
              voices={voices?.data ?? []}
              value={voiceId}
              onChange={setVoiceId}
            />
          </div>
          <p className='flex justify-between gap-3 text-lg'>
            Chi phí
            {cost === undefined ? (
              '–'
            ) : (
              <Credit amount={cost} className='font-bold' />
            )}
          </p>
          {isAuthenticated ? (
            <>
              <Button
                size='xl'
                onClick={() => void start()}
                disabled={cost === undefined || isPending}
              >
                {isPending && <Spinner />}
                Vào thi
              </Button>
              <p className='text-muted-foreground text-sm'>
                {user && cost !== undefined && user.balance >= cost && (
                  <>
                    Thi xong bạn còn <Credit amount={user.balance - cost} />
                    .{' '}
                  </>
                )}
                Bài chấm lỗi thì credit tự trả lại.
              </p>
            </>
          ) : (
            <Button asChild size='xl'>
              <Link
                href={`${route.login}?returnUrl=${encodeURIComponent(`${route.mockTest}?type=${type}`)}`}
              >
                Đăng nhập để thi
              </Link>
            </Button>
          )}
        </section>
      </div>

      {isAuthenticated && (
        <Button asChild variant='link' size='touch' className='px-0 text-base'>
          <Link href={`${route.account}?tab=mock_test_history`}>
            Xem các lần thi trước
          </Link>
        </Button>
      )}

      <InsufficientBalanceDialog
        open={isShortOfCredit}
        cost={cost}
        returnUrl={`${route.mockTest}?type=${type}`}
        onClose={() => setIsShortOfCredit(false)}
      />
    </Container>
  )
}
