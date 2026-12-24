'use client'

import { BandScore } from '@/components/shared/band-score'
import { CHOSEN_TILE_CLASS, TILE_CLASS } from '@/components/shared/tile'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from 'cn'
import { useState } from 'react'

type Criterion = 'fluency' | 'lexical' | 'grammar' | 'pronunciation'

const CRITERIA: Record<
  Criterion,
  { name: string; score: number; notes: [mark: string, advice: string][] }
> = {
  fluency: {
    name: 'Trôi chảy',
    score: 5.5,
    notes: [
      [
        'Dừng 1.8 giây giữa hai câu',
        'để tìm ý. Thử nối bằng "What I like most is...".',
      ],
    ],
  },
  lexical: {
    name: 'Từ vựng',
    score: 6,
    notes: [['hear music', 'nên là "listen to music", vì bạn chủ động nghe.']],
  },
  grammar: {
    name: 'Ngữ pháp',
    score: 5.5,
    notes: [
      ['helps me relaxing', 'sửa thành "helps me relax".'],
      ['enjoy to listen', 'sửa thành "enjoy listening".'],
    ],
  },
  pronunciation: {
    name: 'Phát âm',
    score: 6,
    notes: [
      ['favorite', 'đọc là /ˈfeɪvərɪt/, ba âm tiết.'],
      ['music', 'âm giữa là /z/, bạn đang đọc thành /s/.'],
    ],
  },
}

const ANSWER: [text: string, criterion?: Criterion][] = [
  ['My '],
  ['favorite', 'pronunciation'],
  [' kind of '],
  ['music', 'pronunciation'],
  [' is pop because it '],
  ['helps me relaxing', 'grammar'],
  [' after a long day. '],
  ['(dừng 1.8 giây)', 'fluency'],
  [' I '],
  ['enjoy to listen', 'grammar'],
  [' to it, and I also '],
  ['hear music', 'lexical'],
  [' on my way home.'],
]

const isCriterion = (value: string): value is Criterion => value in CRITERIA

/** A scored answer to try out: each criterion marks its own mistakes. */
export function ScoringDemo() {
  const [picked, setPicked] = useState<Criterion>('grammar')

  return (
    <>
      <ToggleGroup
        type='single'
        spacing={2}
        aria-label='Tiêu chí'
        value={picked}
        onValueChange={(value) => isCriterion(value) && setPicked(value)}
        className='grid w-full grid-cols-4 gap-1.5 sm:gap-2'
      >
        {Object.entries(CRITERIA).map(([key, { name, score }]) => (
          <ToggleGroupItem
            key={key}
            value={key}
            className={cn(
              TILE_CLASS,
              CHOSEN_TILE_CLASS,
              'h-17 w-full flex-col gap-0.5 px-0 text-xs sm:text-[13px]',
            )}
          >
            <BandScore value={score} className='text-xl' />
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p lang='en' className='text-[17px] leading-8'>
        {ANSWER.map(([text, criterion]) =>
          criterion === picked ? (
            <mark
              key={text}
              className='bg-sun text-sun-foreground rounded-md px-0.5 font-semibold'
            >
              {text}
            </mark>
          ) : criterion === 'fluency' ? null : (
            text
          ),
        )}
      </p>
      <ul
        role='status'
        className='text-muted-foreground flex flex-col gap-2 border-t pt-3.5 text-[15px]'
      >
        {CRITERIA[picked].notes.map(([mark, advice]) => (
          <li key={mark}>
            <strong className='text-foreground font-semibold'>{mark}</strong>{' '}
            {advice}
          </li>
        ))}
      </ul>
    </>
  )
}
