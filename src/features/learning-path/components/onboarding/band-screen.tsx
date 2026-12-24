'use client'

import { Label } from '@/components/ui/label'
import { RadioGroup } from '@/components/ui/radio-group'
import BandSelect from '@/features/learning-path/components/fields/band-select'
import ChoiceRow from '@/features/learning-path/components/fields/choice-row'
import { SPEAKING_BAND } from '@/features/learning-path/learning-path.constants'
import { SurveyQuestion, type SurveyScreenProps } from './survey-screen'

const UNKNOWN = 'unknown'
const KNOWN = 'known'

export default function BandScreen({ answers, onChange }: SurveyScreenProps) {
  const { speakingBand } = answers

  return (
    <SurveyQuestion
      title='Bạn đã biết band Speaking của mình chưa?'
      description='Chưa biết cũng không sao, cuối khảo sát mình đo giúp bạn.'
    >
      <RadioGroup
        aria-label='Band Speaking hiện tại'
        value={speakingBand === null ? UNKNOWN : KNOWN}
        onValueChange={(value) =>
          onChange({
            speakingBand: value === KNOWN ? SPEAKING_BAND.DEFAULT : null,
          })
        }
      >
        <ChoiceRow value={UNKNOWN} title='Mình chưa biết' />
        <ChoiceRow value={KNOWN} title='Mình biết rồi' />
      </RadioGroup>
      {speakingBand !== null && (
        <div className='flex items-center gap-3.5 px-4.5'>
          <Label htmlFor='speaking-band' className='text-base font-normal'>
            Band của mình là
          </Label>
          <BandSelect
            id='speaking-band'
            value={speakingBand}
            onChange={(band) => onChange({ speakingBand: band })}
            min={SPEAKING_BAND.MIN}
            max={SPEAKING_BAND.MAX}
          />
        </div>
      )}
    </SurveyQuestion>
  )
}
