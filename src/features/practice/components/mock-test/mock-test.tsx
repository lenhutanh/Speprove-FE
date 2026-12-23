'use client'

import { logo } from '@/assets'
import { Container } from '@/components/layout'
import { ScrollableTabsList } from '@/components/shared/scrollable-tabs-list'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsTrigger } from '@/components/ui/tabs'
import { usePricingQuery } from '@/features/billing/pricing.query'
import { findPoints } from '@/features/billing/pricing.util'
import {
  MOCK_TEST_PRICING_KEY,
  MockTestType,
} from '@/features/practice/mock-test.constants'
import { useCreateMockTestMutation } from '@/features/practice/mock-test.query'
import VoiceSelector from '@/features/voice/components/voice-selector'
import { useVoiceListQuery } from '@/features/voice/voice.query'
import { VoiceType } from '@/features/voice/voice.type'
import { useAuth, useNavigate } from '@/hooks'
import { usePathname } from '@/i18n/navigation'
import route from '@/routes'
import { useAppLoadingStore } from '@/store'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useState } from 'react'
import { toast } from 'sonner'

interface ModeConfig {
  id: MockTestType
  questions: string
  duration: string
}

const MODES: ModeConfig[] = [
  {
    id: 'mock_p1',
    questions: '9',
    duration: '4–5',
  },
  {
    id: 'mock_p2',
    questions: '1',
    duration: '3–4',
  },
  {
    id: 'mock_p3',
    questions: '4',
    duration: '4–5',
  },
  {
    id: 'full_test',
    questions: '14',
    duration: '11–14',
  },
]

function InfoCard({
  label,
  value,
  unit,
}: {
  label: string
  value: React.ReactNode
  unit?: React.ReactNode
}) {
  return (
    <div className='bg-muted/40 border-border flex flex-col items-center gap-1.5 rounded-xl border p-4'>
      <span className='text-muted-foreground text-xs font-medium'>{label}</span>
      <span className='text-2xl leading-none font-semibold'>{value}</span>
      {unit && (
        <span className='text-muted-foreground text-xs leading-none'>
          {unit}
        </span>
      )}
    </div>
  )
}

interface MockTestProps {
  initialMode?: MockTestType
}

export default function MockTest({ initialMode = 'mock_p1' }: MockTestProps) {
  const t = useTranslations('mock_test.setup')
  const tCommon = useTranslations('common')
  const tMsg = useTranslations('mock_test.messages')
  const [mode, setMode] = useState<MockTestType>(initialMode)
  const { data: voiceListRes } = useVoiceListQuery()
  const voices = voiceListRes?.data || []
  const [voiceId, setVoiceId] = useState<string>(' ')
  const { isAuthenticated, user } = useAuth()
  const { withLoading } = useAppLoadingStore()
  const pathname = usePathname()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const createMockTestMutation = useCreateMockTestMutation()

  const { data: pricingRes } = usePricingQuery()
  const priceOf = (type: MockTestType) =>
    findPoints(
      pricingRes?.data,
      MOCK_TEST_PRICING_KEY[type].type,
      MOCK_TEST_PRICING_KEY[type].part,
    )

  const current = MODES.find((m) => m.id === mode)!
  const cost = priceOf(mode)

  const handleStartMock = async (
    selectedMode: MockTestType,
    selectedVoiceId: string,
  ) => {
    if (!isAuthenticated || !user) {
      toast.error(tMsg('login_required'))
      navigate(`${route.login}?returnUrl=${encodeURIComponent(pathname)}`)
      return
    }

    const price = priceOf(selectedMode)
    if (price === undefined) {
      toast.error(tMsg('create_session_error'))
      return
    }

    if (user.balance < price) {
      toast.error(tMsg('insufficient_balance'))
      navigate(`${route.payment}?returnUrl=${encodeURIComponent(pathname)}`)
      return
    }

    try {
      const res = await withLoading(
        createMockTestMutation.mutateAsync({
          type: selectedMode,
          voiceId: selectedVoiceId.trim() ? selectedVoiceId : undefined,
        }),
      )

      if (res.success && res.data?.id) {
        setMode(selectedMode)
        setVoiceId(selectedVoiceId)
        queryClient.invalidateQueries({ queryKey: ['profile'] })
        navigate(`${route.mockTest}/${res.data.id}`)
        return
      }

      toast.error(res.message ?? tMsg('create_session_error'))
    } catch {
      toast.error(tMsg('create_session_error'))
    }
  }

  return (
    <Container contentClassName='space-y-6'>
      <Tabs
        value={mode}
        onValueChange={(v) => setMode(v as MockTestType)}
        className='w-full'
      >
        <ScrollableTabsList containerClassName='w-full max-w-full'>
          {MODES.map((m) => (
            <TabsTrigger value={m.id} key={m.id} className='px-4'>
              {t(`modes.${m.id}.label`)}
            </TabsTrigger>
          ))}
        </ScrollableTabsList>
      </Tabs>

      <div className='grid grid-cols-2 gap-3 md:grid-cols-4'>
        <InfoCard
          label={t('info_labels.questions')}
          value={current.questions}
          unit={tCommon('questions')}
        />
        <InfoCard
          label={t('info_labels.duration')}
          value={current.duration}
          unit={tCommon('minutes')}
        />
        <InfoCard
          label={t('info_labels.topic')}
          value={t(`modes.${mode}.topic`)}
          unit={t(`modes.${mode}.topic_sub`)}
        />
        <InfoCard
          label={t('info_labels.cost')}
          value={
            <span className='flex items-center gap-1.5'>
              <Image src={logo} alt='Points' width={20} height={20} />
              <span>{cost ?? '—'}</span>
            </span>
          }
        />
      </div>

      <div className='bg-muted/20 border-border/30 rounded-xl border px-5 py-4 text-sm leading-relaxed'>
        {t.rich(`modes.${mode}.description`, {
          strong: (chunks) => <strong>{chunks}</strong>,
          em: (chunks) => <em>{chunks}</em>,
        })}
      </div>

      <div className='flex justify-center'>
        <SetupModal
          key={`${mode}-${voiceId}`}
          mode={mode}
          voices={voices}
          voiceId={voiceId}
          onStartMock={handleStartMock}
          isStarting={createMockTestMutation.isPending}
          priceOf={priceOf}
        />
      </div>
    </Container>
  )
}

interface SetupModalProps {
  mode: MockTestType
  voices: VoiceType[]
  voiceId: string
  onStartMock: (selectedMode: MockTestType, selectedVoiceId: string) => void
  isStarting?: boolean
  priceOf: (type: MockTestType) => number | undefined
}

function SetupModal({
  mode,
  voices,
  voiceId,
  onStartMock,
  isStarting = false,
  priceOf,
}: SetupModalProps) {
  const t = useTranslations('mock_test.setup.modal')
  const tSetup = useTranslations('mock_test.setup')
  const tCommon = useTranslations('common')

  const [localMode, setLocalMode] = useState<MockTestType>(mode)
  const [localVoiceId, setLocalVoiceId] = useState<string>(voiceId)
  const selectedVoiceId = voices.some((voice) => voice.id === localVoiceId)
    ? localVoiceId
    : ' '

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button disabled={priceOf(mode) === undefined}>
          {useTranslations('mock_test.setup')('start_button')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
        </DialogHeader>
        <FieldGroup>
          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            <Field>
              <FieldLabel>{tCommon('part')}</FieldLabel>
              <Select
                value={localMode}
                onValueChange={(v) => setLocalMode(v as MockTestType)}
              >
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='mock_p1'>
                    {tSetup('modes.mock_p1.label')}
                  </SelectItem>
                  <SelectItem value='mock_p2'>
                    {tSetup('modes.mock_p2.label')}
                  </SelectItem>
                  <SelectItem value='mock_p3'>
                    {tSetup('modes.mock_p3.label')}
                  </SelectItem>
                  <SelectItem value='full_test'>
                    {tSetup('modes.full_test.label')}
                  </SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>{tCommon('voice')}</FieldLabel>
              <VoiceSelector
                voices={voices}
                value={selectedVoiceId}
                onChange={setLocalVoiceId}
              />
            </Field>
          </div>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={'outline'}>{tCommon('cancel')}</Button>
          </DialogClose>
          <Button
            disabled={isStarting || priceOf(localMode) === undefined}
            onClick={() => onStartMock(localMode, selectedVoiceId)}
          >
            {t('start_now')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
