import { describe, expect, it, vi } from 'vitest'
import { buildServiceWorker } from './push.service-worker'

type ClickListener = (event: unknown) => void

const script = buildServiceWorker(
  { apiKey: 'k', projectId: 'p', messagingSenderId: 's', appId: 'a' },
  '13.4.0',
)

async function click(data?: Record<string, string>, openTabs: unknown[] = []) {
  const order: string[] = []
  let listener: ClickListener | undefined
  const openWindow = vi.fn(() => Promise.resolve())
  const self = {
    location: { origin: 'https://app.test' },
    addEventListener: (_: string, fn: ClickListener) => {
      order.push('click-listener')
      listener = fn
    },
    clients: { matchAll: () => Promise.resolve(openTabs), openWindow },
  }
  const firebase = {
    initializeApp: () => {},
    messaging: () => order.push('messaging'),
  }
  new Function('self', 'importScripts', 'firebase', script)(
    self,
    () => {},
    firebase,
  )

  let done: Promise<unknown> = Promise.resolve()
  listener!({
    notification: {
      data: { FCM_MSG: { data } },
      close: () => {},
    },
    stopImmediatePropagation: () => {},
    waitUntil: (promise: Promise<unknown>) => (done = promise),
  })
  await done

  return { order, openWindow }
}

describe('push service worker', () => {
  it('[AC10] listens for clicks before Firebase does', async () => {
    const { order } = await click({ type: 'payment_succeeded' })

    expect(order).toEqual(['click-listener', 'messaging'])
  })

  it.each([
    [{ type: 'payment_succeeded', refId: 'p1' }, '/account?tab=credit-log'],
    [{ type: 'mock_test_completed', refId: 'm1' }, '/mock-test/m1/result'],
    [{ type: 'path_reminder' }, '/learning-path'],
    [
      { type: 'payment_overdue', refId: 'p1', refCode: 'SP17' },
      '/admin/payments?search=SP17',
    ],
  ])('[AC10] opens the page of %j', async (data, path) => {
    const { openWindow } = await click(data)

    expect(openWindow).toHaveBeenCalledWith(`https://app.test${path}`)
  })

  it('[AC10] reuses an open tab, falling back to the notification list', async () => {
    const navigate = vi.fn()
    const tab = { focus: () => Promise.resolve(), navigate }

    const { openWindow } = await click(undefined, [tab])

    expect(navigate).toHaveBeenCalledWith(
      'https://app.test/account?tab=notifications',
    )
    expect(openWindow).not.toHaveBeenCalled()
  })
})
