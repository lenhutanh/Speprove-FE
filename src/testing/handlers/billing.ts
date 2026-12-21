import { http, HttpResponse } from 'msw'
import {
  mockAdminPackages,
  mockCreditLogs,
  mockPackages,
  mockPayment,
  mockPricing,
} from '../fixtures/billing'

export const billingHandlers = [
  http.get('*/v1/pricing', () => {
    return HttpResponse.json({
      success: true,
      message: 'Get pricing successfully',
      data: mockPricing,
    })
  }),

  http.get('*/v1/credit-package', () => {
    return HttpResponse.json({
      success: true,
      message: 'Success',
      data: mockPackages,
    })
  }),

  http.get('*/v1/credit-package/all', () => {
    return HttpResponse.json({
      success: true,
      message: 'Success',
      data: mockAdminPackages,
    })
  }),

  http.post('*/v1/payment', () => {
    return HttpResponse.json({
      success: true,
      message: 'Create payment successfully',
      data: mockPayment,
    })
  }),

  http.get('*/v1/payment/:id', () => {
    return HttpResponse.json({
      success: true,
      message: 'Get payment details successfully',
      data: mockPayment,
    })
  }),

  http.get('*/v1/credit-log', () => {
    return HttpResponse.json({
      success: true,
      message: 'Get credit log list successfully',
      data: mockCreditLogs,
      meta: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    })
  }),
]
