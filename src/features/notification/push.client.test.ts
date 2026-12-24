import { beforeEach, describe, expect, it, vi } from 'vitest'

const {
  register,
  unregister,
  onRegistered,
  onUnregistered,
  saveRegistration,
  removeRegistration,
  config,
} = vi.hoisted(() => ({
  register: vi.fn(),
  unregister: vi.fn(),
  onRegistered: vi.fn(),
  onUnregistered: vi.fn(),
  removeRegistration: vi.fn(() => Promise.resolve()),
  saveRegistration: vi.fn(() => Promise.resolve()),
  config: {
    pushConfig: { firebase: {}, vapidKey: 'vapid' } as object | null,
  },
}))

vi.mock('firebase/app', () => ({
  getApps: () => [],
  initializeApp: () => ({}),
}))
vi.mock('firebase/messaging', () => ({
  isSupported: () => Promise.resolve(true),
  getMessaging: () => ({}),
  onRegistered,
  onUnregistered,
  register,
  unregister,
}))
vi.mock('@/features/notification/push.config', () => config)
vi.mock('@/features/notification/notification.api', () => ({
  default: {
    registerDevice: saveRegistration,
    removeDevice: removeRegistration,
  },
}))

const browser = (permission: NotificationPermission) => {
  vi.stubGlobal('Notification', { permission })
  vi.stubGlobal('PushManager', class {})
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { register: vi.fn(), ready: Promise.resolve({}) },
  })
}

describe('push registration', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    config.pushConfig = { firebase: {}, vapidKey: 'vapid' }
  })

  it('[AC8] does not touch Firebase while permission has not been asked', async () => {
    browser('default')
    const { getPushState, registerDevice } = await import('./push.client')

    await registerDevice()

    expect(getPushState()).toBe('default')
    expect(register).not.toHaveBeenCalled()
  })

  it('[AC9] saves the installation id that Firebase reports', async () => {
    browser('granted')
    const { registerDevice } = await import('./push.client')

    await registerDevice()
    await registerDevice()
    onRegistered.mock.calls[0][1]('fid-1')

    expect(onRegistered).toHaveBeenCalledTimes(1)
    expect(register).toHaveBeenCalledTimes(2)
    expect(saveRegistration).toHaveBeenCalledWith({
      fid: 'fid-1',
      platform: 'WEB',
    })
  })

  it('[AC25] forgets this browser when the person turns push off, and does not register it again', async () => {
    browser('granted')
    const { registerDevice, unregisterDevice } = await import('./push.client')
    const { useAppPreference } = await import('@/store')
    useAppPreference.setState({ isPushOff: true })

    await unregisterDevice()
    onUnregistered.mock.calls[0][1]('fid-1')
    await registerDevice()

    expect(unregister).toHaveBeenCalledTimes(1)
    expect(removeRegistration).toHaveBeenCalledWith({ fid: 'fid-1' })
    expect(register).not.toHaveBeenCalled()
    useAppPreference.setState({ isPushOff: false })
  })

  it('[AC12] stays silent when registration fails', async () => {
    browser('granted')
    register.mockRejectedValueOnce(new Error('blocked'))
    const { registerDevice } = await import('./push.client')

    await expect(registerDevice()).resolves.toBeUndefined()
  })

  it('[AC12] reports unsupported without Firebase configuration', async () => {
    browser('granted')
    config.pushConfig = null
    const { getPushState } = await import('./push.client')

    expect(getPushState()).toBe('unsupported')
  })
})
