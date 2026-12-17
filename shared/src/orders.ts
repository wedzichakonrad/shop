export const ORDER_STATUSES = [
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Oczekuje na płatność',
  paid: 'Opłacone',
  processing: 'W realizacji',
  shipped: 'Wysłane',
  delivered: 'Dostarczone',
  cancelled: 'Anulowane',
}

/** Allowed status changes. Anything not listed here is rejected by the API. */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

/** Statuses in which a customer may still cancel the order themselves. */
export const CUSTOMER_CANCELLABLE: readonly OrderStatus[] = ['pending', 'paid']

/** The happy path, used to draw the progress timeline. */
export const ORDER_FLOW: readonly OrderStatus[] = [
  'pending',
  'paid',
  'processing',
  'shipped',
  'delivered',
]

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to)
}

export function canCustomerCancel(status: OrderStatus): boolean {
  return CUSTOMER_CANCELLABLE.includes(status)
}

export const PAYMENT_METHODS = ['transfer', 'blik', 'cod'] as const

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  transfer: 'Przelew tradycyjny',
  blik: 'BLIK',
  cod: 'Za pobraniem',
}

/** Online methods can be paid right away; cash on delivery is settled by the courier. */
export const canPayOnline = (order: { status: OrderStatus; paymentMethod: PaymentMethod }) =>
  order.status === 'pending' && order.paymentMethod !== 'cod'

export function formatOrderNumber(id: number, createdAt: string): string {
  return `LUM-${createdAt.slice(0, 4)}-${String(id).padStart(5, '0')}`
}
