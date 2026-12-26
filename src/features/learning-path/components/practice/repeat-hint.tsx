import type { RepeatHint as Hint } from '@/features/learning-path/learning-path.util'

/** One line after an answer of a session: what to improve, or that it reached the learning band. */
export default function RepeatHint({ hint }: { hint: Hint }) {
  return (
    <section
      data-slot='repeat-hint'
      className='bg-mint text-leaf rounded-xl px-5 py-4'
    >
      {hint.isReached ? (
        <p>Câu này đạt band {hint.band.toFixed(1)} rồi, bạn nói tốt lắm!</p>
      ) : (
        <>
          <p className='font-semibold'>Nói lại thì chú ý một điều thôi:</p>
          <p>{hint.improve}</p>
        </>
      )}
    </section>
  )
}
