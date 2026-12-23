'use client'

import { useSaveNoteMutation } from '@/features/practice/mock-test.query'
import type { CurrentQuestion } from '@/features/practice/mock-test.type'
import { useDebounce } from '@/hooks'
import { useEffect, useEffectEvent, useState } from 'react'

const SAVE_DELAY_MS = 800

/** The note of a cue card, saved a moment after the last key. */
export function useCueCardNote(mockTestId: string, question: CurrentQuestion) {
  const [text, setText] = useState(question.note ?? '')
  const [savedText, setSavedText] = useState(text)
  const { mutate, isError } = useSaveNoteMutation(mockTestId)
  const settledText = useDebounce(text, SAVE_DELAY_MS)

  const save = (note: string) => {
    if (note === savedText) return
    mutate(
      { questionId: question.id, note },
      { onSuccess: () => setSavedText(note) },
    )
  }
  const saveSettled = useEffectEvent(save)
  useEffect(() => saveSettled(settledText), [settledText])

  return {
    text,
    setText,
    status: text === savedText ? 'saved' : isError ? 'failed' : 'saving',
    saveNow: () => save(text),
  } as const
}

export type CueCardNote = ReturnType<typeof useCueCardNote>
