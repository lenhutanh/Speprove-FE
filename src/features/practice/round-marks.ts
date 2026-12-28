/** "heard": the examiner read it out. "replayed": the learner used the one extra listen. */
type Mark = 'heard' | 'replayed'

const keyOf = (mockTestId: string, mark: Mark) => `mock_${mockTestId}_${mark}`

/** Kept for the tab, so a reload does not read the same question again. */
export const isMarked = (mockTestId: string, mark: Mark, item: string) =>
  sessionStorage.getItem(keyOf(mockTestId, mark)) === item

/** An answer that is recorded again starts from the question. */
export const clearMarks = (mockTestId: string) => {
  sessionStorage.removeItem(keyOf(mockTestId, 'heard'))
  sessionStorage.removeItem(keyOf(mockTestId, 'replayed'))
}

export const setMark = (mockTestId: string, mark: Mark, item: string) =>
  sessionStorage.setItem(keyOf(mockTestId, mark), item)
