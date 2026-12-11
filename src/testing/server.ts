import { setupServer } from 'msw/node'
import { billingHandlers } from './handlers/billing'

export const server = setupServer(...billingHandlers)
