type Listener = (payload: unknown) => void

/** A connected socket: tests read what was sent and play what the server sends. */
export function buildFakeSocket() {
  const listeners = new Map<string, Set<Listener>>()
  const sent: [event: string, payload: unknown][] = []

  return {
    sent,
    receive: (event: string, payload?: unknown) =>
      listeners.get(event)?.forEach((listener) => listener(payload)),
    socket: {
      on: (event: string, listener: Listener) => {
        listeners.set(event, (listeners.get(event) ?? new Set()).add(listener))
      },
      off: (event: string, listener: Listener) => {
        listeners.get(event)?.delete(listener)
      },
      emit: (event: string, payload?: unknown) => {
        sent.push([event, payload])
      },
    },
  }
}
