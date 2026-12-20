export const pickIpa = (
  word: { ipaUs?: string; ipaUk?: string },
  locale = 'en-US',
) => {
  const us = word.ipaUs ? { accent: 'US', text: word.ipaUs } : undefined
  const uk = word.ipaUk ? { accent: 'UK', text: word.ipaUk } : undefined
  return locale === 'en-US' ? (us ?? uk) : (uk ?? us)
}
