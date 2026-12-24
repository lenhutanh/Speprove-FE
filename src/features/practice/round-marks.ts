/** "heard": the examiner read it out. "replayed": the learner used the one extra listen. */
type Mark = 'heard' | 'replayed'

const keyOf = (mockTestId: string, mark: Mark) => `mock_${mockTestId}_${mark}`

/** Kept for the tab, so a reload does not read the same question again. */
export const isMarked = (mockTestId: string, mark: Mark, item: string) =>
  sessionStorage.getItem(keyOf(mockTestId, mark)) === item

export const setMark = (mockTestId: string, mark: Mark, item: string) =>
  sessionStorage.setItem(keyOf(mockTestId, mark), item)
