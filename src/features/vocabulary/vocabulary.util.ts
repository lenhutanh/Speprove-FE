export const pickIpa = (
  word: { ipaUs?: string; ipaUk?: string },
  locale = 'en-US',
) => {
  const us = word.ipaUs ? { accent: 'Mỹ', text: word.ipaUs } : undefined
  const uk = word.ipaUk ? { accent: 'Anh', text: word.ipaUk } : undefined
  return locale === 'en-US' ? (us ?? uk) : (uk ?? us)
}

/** Cuts a sentence around a word, so that the word can stand out in it. */
export const splitAround = (sentence: string, word: string) => {
  const start = sentence.toLowerCase().indexOf(word.toLowerCase())
  if (start < 0) return { before: sentence, match: '', after: '' }

  const end = start + word.length
  return {
    before: sentence.slice(0, start),
    match: sentence.slice(start, end),
    after: sentence.slice(end),
  }
}
