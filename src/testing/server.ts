import { setupServer } from 'msw/node'
import { billingHandlers } from './handlers/billing'
import { voiceHandlers } from './handlers/voice'

export const server = setupServer(...billingHandlers, ...voiceHandlers)
