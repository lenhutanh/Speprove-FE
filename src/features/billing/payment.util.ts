import type { AdminPayment } from './payment.type'

/** The code of an order as the learner sees it in the transfer note. */
export const nameOrder = ({ orderCode }: Pick<AdminPayment, 'orderCode'>) =>
  `SP${orderCode}`
