'use client'

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from 'cn'
import { memo, useState, type ReactNode } from 'react'
import type { Mark, Segment } from './answer-marks'

const MARK_CLASS: Record<Mark['severity'], string> = {
  minor: 'bg-sun text-sun-foreground',
  major: 'bg-rose text-rose-foreground border-b-2 border-rose-foreground',
}

interface MarkedTranscriptProps {
  segments: Segment[]
  playingIndex?: number
  renderDetail: (mark: Mark) => ReactNode
}

/** What the learner said: pieces with a mark can be pressed, the word being heard is lit. */
export const MarkedTranscript = memo(function MarkedTranscript({
  segments,
  playingIndex,
  renderDetail,
}: MarkedTranscriptProps) {
  const isMobile = useIsMobile()
  const [openKey, setOpenKey] = useState<string | null>(null)
  const openMark = segments.find(({ key }) => key === openKey)?.mark

  return (
    <div className='space-y-4'>
      <p lang='en' className='text-[19px] leading-[2.2]'>
        {segments.map(({ key, words, mark }) => {
          const content =
            mark?.kind === 'pause'
              ? `${mark.pause.duration.toFixed(1)}s`
              : words.map((word, index) => (
                  <span key={word.wordIndex}>
                    {index > 0 && ' '}
                    <span
                      data-playing={
                        word.wordIndex === playingIndex || undefined
                      }
                      className='data-playing:bg-primary data-playing:text-primary-foreground -mx-0.5 inline-block rounded-md px-0.5 transition-transform motion-safe:data-playing:scale-[1.28]'
                    >
                      {word.word}
                      {word.punctuationAfter}
                    </span>
                  </span>
                ))
          if (!mark) return <span key={key}>{content} </span>

          return (
            <span key={key}>
              <Popover
                open={!isMobile && key === openKey}
                onOpenChange={(isOpen) =>
                  !isMobile && setOpenKey(isOpen ? key : null)
                }
              >
                <PopoverTrigger asChild>
                  <span
                    role='button'
                    tabIndex={0}
                    aria-expanded={key === openKey}
                    aria-label={
                      mark.kind === 'pause'
                        ? `Dừng ${mark.pause.duration.toFixed(1)} giây`
                        : undefined
                    }
                    onClick={() =>
                      isMobile && setOpenKey(key === openKey ? null : key)
                    }
                    onKeyDown={(event) => {
                      if (event.key !== 'Enter' && event.key !== ' ') return
                      event.preventDefault()
                      event.currentTarget.click()
                    }}
                    className={cn(
                      'cursor-pointer rounded-md px-1 py-0.5 focus-visible:outline-2',
                      MARK_CLASS[mark.severity],
                      mark.kind === 'pause' && 'text-sm font-semibold',
                      key === openKey && 'ring-foreground ring-2',
                    )}
                  >
                    {content}
                  </span>
                </PopoverTrigger>
                <PopoverContent align='start' className='w-80 rounded-xl'>
                  {renderDetail(mark)}
                </PopoverContent>
              </Popover>{' '}
            </span>
          )
        })}
      </p>
      {isMobile && openMark && (
        <div role='status' className='bg-muted rounded-xl p-4'>
          {renderDetail(openMark)}
        </div>
      )}
    </div>
  )
})
