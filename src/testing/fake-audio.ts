/** Every sound opened by a screen, the last one at the end. */
export const openedSounds: FakeAudio[] = []

/** An `Audio` that plays only when the test says so. */
export class FakeAudio {
  /** Set to refuse playing, as a browser does before the first press */
  static isBlocked = false

  currentTime = 0
  duration = 10
  onplay?: () => void
  onpause?: () => void
  onended?: () => void

  constructor(readonly source: string) {
    openedSounds.push(this)
  }

  play = async () => {
    if (FakeAudio.isBlocked) throw new Error('NotAllowedError')
    this.onplay?.()
  }

  pause = () => this.onpause?.()
}
