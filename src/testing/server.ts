import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { billingHandlers } from './handlers/billing'

export const handlers = [
  http.get('http://localhost/api/health', () => {
    return HttpResponse.json({ status: 'ok' })
  }),
  ...billingHandlers,
]

export const server = setupServer(...handlers)
