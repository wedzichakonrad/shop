import { describe, expect, it } from 'vitest'

import {
  canCustomerCancel,
  canTransition,
  formatOrderNumber,
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
} from './orders.ts'
import { calculateShipping, FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from './pricing.ts'

describe('order status machine', () => {
  it('follows the happy path', () => {
    expect(canTransition('pending', 'paid')).toBe(true)
    expect(canTransition('paid', 'processing')).toBe(true)
    expect(canTransition('processing', 'shipped')).toBe(true)
    expect(canTransition('shipped', 'delivered')).toBe(true)
  })

  it('rejects skipping steps and going backwards', () => {
    expect(canTransition('pending', 'shipped')).toBe(false)
    expect(canTransition('delivered', 'pending')).toBe(false)
    expect(canTransition('shipped', 'cancelled')).toBe(false)
  })

  it('treats delivered and cancelled as final', () => {
    expect(ORDER_TRANSITIONS.delivered).toEqual([])
    expect(ORDER_TRANSITIONS.cancelled).toEqual([])
  })

  it('only references known statuses', () => {
    for (const targets of Object.values(ORDER_TRANSITIONS)) {
      for (const target of targets) expect(ORDER_STATUSES).toContain(target)
    }
  })

  it('lets customers cancel only before processing', () => {
    expect(canCustomerCancel('pending')).toBe(true)
    expect(canCustomerCancel('paid')).toBe(true)
    expect(canCustomerCancel('processing')).toBe(false)
  })

  it('formats order numbers', () => {
    expect(formatOrderNumber(42, '2026-12-16T10:00:00.000Z')).toBe('LUM-2026-00042')
  })
})

describe('calculateShipping', () => {
  it.each([
    [0, 0],
    [FREE_SHIPPING_THRESHOLD - 1, SHIPPING_COST],
    [FREE_SHIPPING_THRESHOLD, 0],
  ])('subtotal %i → %i', (subtotal, expected) => {
    expect(calculateShipping(subtotal)).toBe(expected)
  })
})
